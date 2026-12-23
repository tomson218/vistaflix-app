using backend.Domain;
using backend.Domain.MovieScreenings;
using backend.Domain.Orders;
using backend.Domain.Users;
using backend.Services.Email;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Stripe;
using Stripe.Checkout;

namespace backend.Services.Payments
{
    /// <summary>
    /// Keeps orders in step with their Stripe Checkout sessions: starts a payment, marks an order paid,
    /// and releases the seats of orders that weren't paid in time or were cancelled.
    /// </summary>
    public class OrderPaymentService(
        VistaFlixContext db,
        IOptions<PaymentSettings> options,
        IHttpClientFactory httpClientFactory,
        PurchaseConfirmationSender purchaseConfirmation,
        ILogger<OrderPaymentService> logger)
    {
        /// <summary>The named HttpClient that carries the Stripe API calls; the integration tests swap its handler for a fake Stripe.</summary>
        public const string StripeHttpClientName = "Stripe";

        // Stripe keeps a Checkout session open for at least 30 minutes; the seat hold is shorter,
        // so the session is closed early (see ReconcileAsync) when the hold runs out.
        private static readonly TimeSpan MinimumCheckoutSessionLifetime = TimeSpan.FromMinutes(31);

        private const string PaidStatus = "paid";
        private const string NoPaymentRequiredStatus = "no_payment_required";
        private const string OpenSessionStatus = "open";
        private const string ExpiredSessionStatus = "expired";

        private readonly PaymentSettings settings = options.Value;

        public bool IsConfigured => settings.IsConfigured;

        private SessionService Sessions => new(new StripeClient(new StripeClientOptions
        {
            ApiKey = settings.SecretKey,
            // Sent as the Stripe-Context header, which Organization API keys require.
            StripeContext = settings.AccountId.IsBlank() ? null : settings.AccountId,
            HttpClient = new SystemNetHttpClient(httpClientFactory.CreateClient(StripeHttpClientName)),
        }));

        /// <summary>Opens a Stripe Checkout session for a pending order and returns the URL of Stripe's payment page.</summary>
        public async Task<Session> CreateCheckoutSessionAsync(Order order, MovieScreening screening, User user, CancellationToken ct)
        {
            var seats = order.Tickets.Select(t => t.Seating).ToList();
            var frontendUrl = settings.FrontendBaseUrl.TrimEnd('/');

            var sessionOptions = new SessionCreateOptions
            {
                Mode = "payment",
                // Stripe would otherwise follow the browser language (e.g. Polish "Ilość"); the app is in English.
                Locale = "en",
                CustomerEmail = user.Email,
                ClientReferenceId = order.Id.ToString(),
                Metadata = new Dictionary<string, string> { ["orderId"] = order.Id.ToString() },
                ExpiresAt = DateTime.UtcNow.Add(MinimumCheckoutSessionLifetime),
                SuccessUrl = $"{frontendUrl}/payment/success?order={order.Id}",
                CancelUrl = $"{frontendUrl}/payment/cancelled?order={order.Id}",
                LineItems =
                [
                    new SessionLineItemOptions
                    {
                        Quantity = seats.Count,
                        PriceData = new SessionLineItemPriceDataOptions
                        {
                            Currency = "pln",
                            UnitAmount = screening.TicketPrice,
                            ProductData = new SessionLineItemPriceDataProductDataOptions
                            {
                                Name = CheckoutLineItem.Name(screening),
                                Description = CheckoutLineItem.Description(screening, seats),
                                Images = [CheckoutLineItem.ImageUrl(screening.Movie, frontendUrl)],
                            },
                        },
                    },
                ],
            };

            // The same order never opens two sessions, even if the request is retried.
            var requestOptions = new RequestOptions { IdempotencyKey = $"checkout-order-{order.Id}" };

            return await Sessions.CreateAsync(sessionOptions, requestOptions, ct);
        }

        /// <summary>
        /// Brings a pending order up to date with Stripe: paid sessions mark it paid, expired ones release its seats.
        /// With <paramref name="releaseIfUnpaid"/> (the hold ran out, or the user cancelled) an open session is closed
        /// first, so it can no longer be paid, and the seats are released.
        /// </summary>
        public async Task ReconcileAsync(Order order, bool releaseIfUnpaid, CancellationToken ct)
        {
            var isPending = order.Status == OrderStatus.Pending;

            if (!isPending)
                return;

            if (!CanAskStripeAbout(order))
            {
                if (releaseIfUnpaid)
                    await ReleaseAsync(order, ct);

                return;
            }

            var session = await ReadSessionAsync(order, releaseIfUnpaid, ct);
            await ApplySessionAsync(order, session, ct);
        }

        // Orders placed before online payment have no session, and without a secret key Stripe can't be asked.
        private bool CanAskStripeAbout(Order order) => !order.StripeCheckoutSessionId.IsBlank() && IsConfigured;

        // The order's session as it stands now; with closeIfOpen, an open one is closed first so it can't be paid any more.
        private async Task<Session> ReadSessionAsync(Order order, bool closeIfOpen, CancellationToken ct)
        {
            var session = await Sessions.GetAsync(order.StripeCheckoutSessionId, cancellationToken: ct);
            var isOpen = session.Status == OpenSessionStatus;

            return isOpen && closeIfOpen ? await CloseSessionAsync(session, ct) : session;
        }

        private async Task ApplySessionAsync(Order order, Session session, CancellationToken ct)
        {
            var isPaid = session.PaymentStatus is PaidStatus or NoPaymentRequiredStatus;
            var isExpired = session.Status == ExpiredSessionStatus;

            if (isPaid)
                await MarkPaidAsync(order, ct);
            else if (isExpired)
                await ReleaseAsync(order, ct);
            // Otherwise the payment is still in progress (e.g. a bank transfer): keep the seats until Stripe reports back.
        }

        /// <summary>Releases the seats of a pending order whose payment failed.</summary>
        public async Task ReleaseAsync(Order order, CancellationToken ct)
        {
            await db.Entry(order).Collection(o => o.Tickets).LoadAsync(ct);

            order.Status = OrderStatus.Expired;
            db.Tickets.RemoveRange(order.Tickets);
            await db.SaveChangesAsync(ct);

            logger.LogInformation("Order {OrderId} expired; its seats were released.", order.Id);
        }

        /// <summary>Pending orders whose seat hold has run out (optionally only for one screening).</summary>
        public Task<List<Order>> FindStalePendingOrdersAsync(int? movieScreeningId, CancellationToken ct)
        {
            var now = DateTime.UtcNow;
            var staleOrders = db.Orders
                .Where(o => o.Status == OrderStatus.Pending)
                .Where(o => o.ExpiresAt <= now);

            if (movieScreeningId.HasValue)
                staleOrders = staleOrders.Where(o => o.Tickets.Any(t => t.MovieScreeningId == movieScreeningId));

            return staleOrders.ToListAsync(ct);
        }

        private async Task MarkPaidAsync(Order order, CancellationToken ct)
        {
            // One conditional UPDATE rather than SaveChanges: the webhook and the customer coming back from Stripe
            // often confirm the same payment at once, and only the request that really flips the order sends the e-mail.
            var flippedOrders = await db.Orders
                .Where(o => o.Id == order.Id)
                .Where(o => o.Status == OrderStatus.Pending)
                .ExecuteUpdateAsync(setters => setters.SetProperty(o => o.Status, OrderStatus.Paid), ct);

            // Keep the tracked order in step, without a second UPDATE on the next SaveChanges.
            var status = db.Entry(order).Property(o => o.Status);
            status.CurrentValue = OrderStatus.Paid;
            status.OriginalValue = OrderStatus.Paid;

            if (!HasMarkedPaid(flippedOrders))
                return;

            logger.LogInformation("Order {OrderId} was paid.", order.Id);

            // Not cancelled with the request: the order is paid now, so the customer should get the e-mail
            // even if they close the tab while it is being sent.
            await purchaseConfirmation.SendAsync(order.Id, CancellationToken.None);
        }

        private static bool HasMarkedPaid(int flippedOrders) => flippedOrders == 1;

        // Closes an open session so it can't be paid any more. If the user paid at the last moment,
        // Stripe refuses; the session is then re-read so the payment still counts.
        private async Task<Session> CloseSessionAsync(Session session, CancellationToken ct)
        {
            try
            {
                return await Sessions.ExpireAsync(session.Id, cancellationToken: ct);
            }
            catch (StripeException exception)
            {
                logger.LogWarning(exception, "Could not close Checkout session {SessionId}; re-reading it.", session.Id);
                return await Sessions.GetAsync(session.Id, cancellationToken: ct);
            }
        }
    }
}
