using backend.Domain;
using backend.Domain.Orders;
using Order = backend.Domain.Orders.Order;
using backend.Domain.Tickets;
using backend.Services;
using backend.Services.Payments;
using FastEndpoints;
using FastEndpoints.Security;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using System.Diagnostics.CodeAnalysis;
using backend.Domain.MovieScreenings;
using backend.Domain.Users;

namespace backend.Features.Orders.CreateCheckout
{
    /// <summary>
    /// Holds the chosen seats in a pending order and opens a Stripe Checkout session for it.
    /// The seats stay held for 15 minutes; if the order isn't paid by then, they are released.
    /// </summary>
    public class CreateCheckoutEndpoint(VistaFlixContext db, OrderPaymentService payments, ILogger<CreateCheckoutEndpoint> logger)
        : Endpoint<CreateCheckoutRequest, CreateCheckoutResponse>
    {
        public override void Configure()
        {
            Post("/checkout");
            Group<OrdersGroup>();
            Description(x => x
                .Produces(404)
                .Produces(409)
                .Produces(502)
                .Produces(503));
        }

        public override async Task HandleAsync(CreateCheckoutRequest req, CancellationToken ct)
        {
            if (!IsPaymentAvailable())
            {
                await Send.ErrorsAsync(StatusCodes.Status503ServiceUnavailable, ct);
                return;
            }

            var screening = await db.MovieScreenings
                .Include(ms => ms.Movie)
                .SingleOrDefaultAsync(ms => ms.Id == req.MovieScreeningId, ct);

            if (!ScreeningExists(screening))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            var now = DateTime.UtcNow;
            var hasStarted = screening.ScreeningDateTime <= now;

            if (hasStarted)
            {
                AddError(r => r.MovieScreeningId, "This screening has already started.");
                await Send.ErrorsAsync(cancellation: ct);
                return;
            }

            var userId = int.Parse(User.ClaimValue(TokenService.UserIdClaim)!);
            var user = await db.Users.FindAsync([userId], ct);

            if (!AccountExists(user))
            {
                await Send.UnauthorizedAsync(ct);
                return;
            }

            await HoldSeatsAndOpenSessionAsync(req, screening, user, now, ct);
        }

        // Puts the seats in a pending order and sends the user to Stripe; 409 if someone else just took a seat,
        // 502 (with the seats released again) if Stripe can't open the payment page.
        private async Task HoldSeatsAndOpenSessionAsync(
            CreateCheckoutRequest req, MovieScreening screening, User user, DateTime now, CancellationToken ct)
        {
            // Seats held by orders whose hold ran out are free again.
            foreach (var staleOrder in await payments.FindStalePendingOrdersAsync(screening.Id, ct))
                await payments.ReconcileAsync(staleOrder, releaseIfUnpaid: true, ct);

            var order = new Order
            {
                User = user,
                CreatedAt = now,
                Status = OrderStatus.Pending,
                ExpiresAt = now.Add(PaymentSettings.SeatHoldDuration),
                TotalAmount = req.Seats.Count * screening.TicketPrice,
                Tickets = req.Seats
                    .Select(seat => new Ticket { MovieScreeningId = screening.Id, Seating = seat, Amount = screening.TicketPrice })
                    .ToList(),
            };
            db.Orders.Add(order);

            var areSeatsHeld = await TrySaveAsync(ct);

            if (!areSeatsHeld)
            {
                AddError(r => r.Seats, "Some of these seats were just taken by someone else.");
                await Send.ErrorsAsync(StatusCodes.Status409Conflict, ct);
                return;
            }

            try
            {
                var session = await payments.CreateCheckoutSessionAsync(order, screening, user, ct);

                order.StripeCheckoutSessionId = session.Id;
                await db.SaveChangesAsync(ct);

                await Send.OkAsync(new CreateCheckoutResponse(order.Id, session.Url, order.ExpiresAt.Value), ct);
            }
            catch (Stripe.StripeException exception)
            {
                logger.LogError(exception, "Opening a Checkout session for order {OrderId} failed.", order.Id);
                await payments.ReleaseAsync(order, ct);
                await Send.ErrorsAsync(StatusCodes.Status502BadGateway, ct);
            }
        }

        // False when another order took one of the seats first (the unique seat index refused the tickets).
        private async Task<bool> TrySaveAsync(CancellationToken ct)
        {
            try
            {
                await db.SaveChangesAsync(ct);
                return true;
            }
            catch (DbUpdateException exception) when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
            {
                db.ChangeTracker.Clear();
                return false;
            }
        }

        // Online payment needs a Stripe secret key in the configuration.
        private bool IsPaymentAvailable() => payments.IsConfigured;

        private static bool ScreeningExists([NotNullWhen(true)] MovieScreening? screening) => screening.IsPresent();

        // The session can outlive the account: the user may have been deleted since logging in.
        private static bool AccountExists([NotNullWhen(true)] User? user) => user.IsPresent();
    }
}
