using backend.Domain;
using backend.Services;
using backend.Services.Payments;
using FastEndpoints;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics.CodeAnalysis;
using Order = backend.Domain.Orders.Order;

namespace backend.Features.Orders.ConfirmPayment
{
    /// <summary>
    /// Called when the user comes back from Stripe's payment page: asks Stripe whether the order was paid
    /// and returns its status. Works without webhooks, which makes local development simpler.
    /// </summary>
    public class ConfirmPaymentEndpoint(VistaFlixContext db, OrderPaymentService payments)
        : Endpoint<OrderPaymentRequest, OrderPaymentResponse>
    {
        public override void Configure()
        {
            Post("/{Id}/payment/confirm");
            Group<OrdersGroup>();
            Description(x => x.Produces(404));
        }

        public override async Task HandleAsync(OrderPaymentRequest req, CancellationToken ct)
        {
            var order = await db.Orders.SingleOrDefaultAsync(o => o.Id == req.Id, ct);

            if (!OrderExists(order))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            if (!CanAccessOrder(order))
            {
                await Send.ForbiddenAsync(ct);
                return;
            }

            await payments.ReconcileAsync(order, releaseIfUnpaid: HasHoldRunOut(order), ct);

            var seats = await db.Tickets
                .Where(t => t.OrderId == order.Id)
                .OrderBy(t => t.Seating)
                .Select(t => new { t.MovieScreeningId, t.Seating })
                .ToListAsync(ct);

            var movieScreeningId = seats.Select(s => (int?)s.MovieScreeningId).FirstOrDefault();

            await Send.OkAsync(new OrderPaymentResponse(order.Id, order.Status, movieScreeningId, seats.Select(s => s.Seating).ToList()), ct);
        }

        private static bool OrderExists([NotNullWhen(true)] Order? order) => order.IsPresent();

        // Only the order's owner (or an admin) may check its payment.
        private bool CanAccessOrder(Order order) => User.CanAccessDataOf(order.UserId);

        // The 15-minute seat hold is over: an unpaid order can be released.
        private static bool HasHoldRunOut(Order order) => order.ExpiresAt <= DateTime.UtcNow;
    }
}
