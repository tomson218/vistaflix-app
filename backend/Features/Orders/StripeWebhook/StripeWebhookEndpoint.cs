using backend.Domain;
using backend.Domain.Orders;
using backend.Services;
using backend.Services.Payments;
using FastEndpoints;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Stripe;
using Stripe.Checkout;
using System.Diagnostics.CodeAnalysis;
using Order = backend.Domain.Orders.Order;

namespace backend.Features.Orders.StripeWebhook
{
    /// <summary>
    /// Receives Checkout session events from Stripe, so orders are updated even when the user never comes back
    /// to the app (e.g. closes the tab after paying). Locally: stripe listen --forward-to localhost:5105/api/v1/orders/stripe-webhook
    /// </summary>
    public class StripeWebhookEndpoint(VistaFlixContext db, OrderPaymentService payments, IOptions<PaymentSettings> options, ILogger<StripeWebhookEndpoint> logger)
        : EndpointWithoutRequest
    {
        public const string Route = "/stripe-webhook";
        private const string SignatureHeader = "Stripe-Signature";

        private static readonly string[] HandledEvents =
        [
            EventTypes.CheckoutSessionCompleted,
            EventTypes.CheckoutSessionAsyncPaymentSucceeded,
            EventTypes.CheckoutSessionAsyncPaymentFailed,
            EventTypes.CheckoutSessionExpired,
        ];

        public override void Configure()
        {
            Post(Route);
            Group<OrdersGroup>();
            AllowAnonymous();
            // Called by Stripe, not by the frontend.
            Description(x => x.ExcludeFromDescription());
        }

        public override async Task HandleAsync(CancellationToken ct)
        {
            var webhookSecret = options.Value.WebhookSecret;

            if (!IsWebhookConfigured(webhookSecret))
            {
                await Send.ErrorsAsync(StatusCodes.Status503ServiceUnavailable, ct);
                return;
            }

            using var reader = new StreamReader(HttpContext.Request.Body);
            var payload = await reader.ReadToEndAsync(ct);

            Event stripeEvent;

            try
            {
                stripeEvent = EventUtility.ConstructEvent(
                    payload,
                    HttpContext.Request.Headers[SignatureHeader],
                    webhookSecret,
                    throwOnApiVersionMismatch: false);
            }
            catch (StripeException exception)
            {
                logger.LogWarning(exception, "Rejected a Stripe webhook with an invalid signature.");
                await Send.ErrorsAsync(cancellation: ct);
                return;
            }

            var session = stripeEvent.Data.Object as Session;

            if (IsHandledEvent(stripeEvent) && IsCheckoutSession(session))
                await UpdateOrderAsync(stripeEvent.Type, session, ct);

            // Stripe only needs to know the event arrived; unknown events are ignored.
            await Send.OkAsync(cancellation: ct);
        }

        private async Task UpdateOrderAsync(string eventType, Session session, CancellationToken ct)
        {
            var order = await db.Orders.SingleOrDefaultAsync(o => o.StripeCheckoutSessionId == session.Id, ct);

            if (!OrderExists(order))
            {
                logger.LogWarning("No order for Checkout session {SessionId}.", session.Id);
                return;
            }

            if (HasPaymentFailed(eventType) && IsPending(order))
                await payments.ReleaseAsync(order, ct);
            else
                // Re-reads the session from Stripe, so a replayed or out-of-order event can't set a wrong status.
                await payments.ReconcileAsync(order, releaseIfUnpaid: false, ct);
        }

        // Without the signing secret, Stripe's signature can't be checked.
        private static bool IsWebhookConfigured([NotNullWhen(true)] string? webhookSecret) => !webhookSecret.IsBlank();

        private static bool IsHandledEvent(Event stripeEvent) => HandledEvents.Contains(stripeEvent.Type);

        // The handled events all carry a Checkout session.
        private static bool IsCheckoutSession([NotNullWhen(true)] Session? session) => session.IsPresent();

        private static bool OrderExists([NotNullWhen(true)] Order? order) => order.IsPresent();

        // A delayed payment method (e.g. a bank transfer) was declined after checkout.
        private static bool HasPaymentFailed(string eventType) => eventType == EventTypes.CheckoutSessionAsyncPaymentFailed;

        private static bool IsPending(Order order) => order.Status == OrderStatus.Pending;
    }
}
