using System.Collections.Concurrent;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using backend.Services;

namespace backend.IntegrationTests.TestSupport
{
    /// <summary>
    /// Stands in for the Stripe API on <see cref="ApiFactory.WithStripe"/>: it keeps Checkout sessions in memory and
    /// answers the three calls the API makes (create, read, expire). Tests then play the customer, e.g. with <see cref="Pay"/>.
    /// </summary>
    public partial class FakeStripe
    {
        public const string SecretKey = "sk_test_integration";
        public const string WebhookSecret = "whsec_integration";
        public const string CheckoutUrl = "https://checkout.stripe.test/pay";

        public const string OpenStatus = "open";
        public const string CompleteStatus = "complete";
        public const string ExpiredStatus = "expired";
        public const string PaidStatus = "paid";
        public const string UnpaidStatus = "unpaid";

        private static readonly TimeSpan GateTimeout = TimeSpan.FromSeconds(5);

        private readonly ConcurrentDictionary<string, FakeSession> sessions = new();
        private int lastSessionNumber;
        private TaskCompletionSource? readGate;
        private int readsToHold;
        private int heldReads;

        /// <summary>Stripe answers a new session with an error (e.g. an invalid API key).</summary>
        public bool RefusesNewSessions { get; set; }

        /// <summary>Stripe refuses to close a session, as it does when the customer paid at the last moment.</summary>
        public bool RefusesToExpire { get; set; }

        public IReadOnlyCollection<FakeSession> Sessions => sessions.Values.ToList();

        public void Reset()
        {
            sessions.Clear();
            RefusesNewSessions = false;
            RefusesToExpire = false;
            readGate = null;
        }

        /// <summary>
        /// Answers no session read until <paramref name="count"/> of them are waiting, so that many requests have all
        /// loaded their order before any of them changes it: a race on demand.
        /// </summary>
        public void HoldSessionReadsUntil(int count)
        {
            readsToHold = count;
            heldReads = 0;
            readGate = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        }

        /// <summary>A session that already exists, for an order seeded straight into the database.</summary>
        public string AddSession(string status = OpenStatus, string paymentStatus = UnpaidStatus)
        {
            var session = new FakeSession(NextSessionId(), status, paymentStatus);
            sessions[session.Id] = session;

            return session.Id;
        }

        /// <summary>The customer pays on Stripe's page.</summary>
        public void Pay(string sessionId) => sessions[sessionId] = sessions[sessionId] with { Status = CompleteStatus, PaymentStatus = PaidStatus };

        public FakeSession Session(string sessionId) => sessions[sessionId];

        /// <summary>A webhook event about a session, signed with <see cref="WebhookSecret"/> as Stripe signs it.</summary>
        public SignedWebhook Webhook(string eventType, string sessionId, string secret = WebhookSecret)
        {
            var stripeEvent = new Dictionary<string, object>
            {
                ["id"] = $"evt_{Guid.NewGuid():N}",
                ["object"] = "event",
                ["type"] = eventType,
                ["created"] = DateTimeOffset.UtcNow.ToUnixTimeSeconds(),
                ["data"] = new Dictionary<string, object> { ["object"] = ToJson(sessions[sessionId]) },
            };
            var payload = JsonSerializer.Serialize(stripeEvent);
            var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            var signature = Convert.ToHexStringLower(
                HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), Encoding.UTF8.GetBytes($"{timestamp}.{payload}")));

            return new SignedWebhook(payload, $"t={timestamp},v1={signature}");
        }

        internal async Task<HttpResponseMessage> HandleAsync(HttpRequestMessage request)
        {
            var path = request.RequestUri!.AbsolutePath;
            var isPost = request.Method == HttpMethod.Post;

            if (isPost && path == "/v1/checkout/sessions")
                return CreateSession();

            var expire = ExpireRoute().Match(path);

            if (isPost && expire.Success)
                return ExpireSession(expire.Groups["id"].Value);

            var read = SessionRoute().Match(path);

            if (request.Method == HttpMethod.Get && read.Success)
            {
                await WaitAtTheGateAsync();
                return Ok(sessions[read.Groups["id"].Value]);
            }

            return Error(HttpStatusCode.NotFound, $"The fake Stripe has no route for {request.Method} {path}.");
        }

        private async Task WaitAtTheGateAsync()
        {
            var gate = readGate;

            if (gate.IsMissing())
                return;

            if (Interlocked.Increment(ref heldReads) >= readsToHold)
                gate.TrySetResult();

            await gate.Task.WaitAsync(GateTimeout);
        }

        private HttpResponseMessage CreateSession()
        {
            if (RefusesNewSessions)
                return Error(HttpStatusCode.Unauthorized, "Invalid API Key provided.");

            var session = new FakeSession(NextSessionId(), OpenStatus, UnpaidStatus);
            sessions[session.Id] = session;

            return Ok(session);
        }

        private HttpResponseMessage ExpireSession(string sessionId)
        {
            if (RefusesToExpire)
                return Error(HttpStatusCode.BadRequest, "Only Checkout Sessions with a status of open can be expired.");

            var session = sessions[sessionId] with { Status = ExpiredStatus };
            sessions[sessionId] = session;

            return Ok(session);
        }

        private string NextSessionId() => $"cs_test_{Interlocked.Increment(ref lastSessionNumber)}";

        private static Dictionary<string, object> ToJson(FakeSession session) => new()
        {
            ["id"] = session.Id,
            ["object"] = "checkout.session",
            ["url"] = CheckoutUrl,
            ["status"] = session.Status,
            ["payment_status"] = session.PaymentStatus,
        };

        private static HttpResponseMessage Ok(FakeSession session) => Json(HttpStatusCode.OK, ToJson(session));

        private static HttpResponseMessage Error(HttpStatusCode status, string message) =>
            Json(status, new Dictionary<string, object>
            {
                ["error"] = new Dictionary<string, object> { ["type"] = "invalid_request_error", ["message"] = message },
            });

        private static HttpResponseMessage Json(HttpStatusCode status, object body) => new(status)
        {
            Content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json"),
        };

        [GeneratedRegex("^/v1/checkout/sessions/(?<id>[^/]+)$")]
        private static partial Regex SessionRoute();

        [GeneratedRegex("^/v1/checkout/sessions/(?<id>[^/]+)/expire$")]
        private static partial Regex ExpireRoute();
    }

    public record FakeSession(string Id, string Status, string PaymentStatus);

    /// <param name="Signature">The value of the Stripe-Signature header.</param>
    public record SignedWebhook(string Payload, string Signature);

    /// <summary>
    /// Sends the API's Stripe calls to <see cref="FakeStripe"/>. A new handler per HttpClient, because the
    /// HttpClientFactory disposes the handlers it retires.
    /// </summary>
    public class FakeStripeHandler(FakeStripe stripe) : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken) =>
            stripe.HandleAsync(request);
    }
}
