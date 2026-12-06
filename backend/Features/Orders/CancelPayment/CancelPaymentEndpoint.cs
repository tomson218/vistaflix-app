using backend.Domain;
using backend.Services;
using backend.Services.Payments;
using FastEndpoints;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics.CodeAnalysis;
using Order = backend.Domain.Orders.Order;

namespace backend.Features.Orders.CancelPayment
{
    /// <summary>
    /// Called when the user leaves Stripe's payment page without paying: closes the Checkout session and
    /// releases the order's seats. Returns the seats it held, so the user can go back and try again.
    /// If the order was paid after all, it stays paid.
    /// </summary>
    public class CancelPaymentEndpoint(VistaFlixContext db, OrderPaymentService payments)
        : Endpoint<OrderPaymentRequest, OrderPaymentResponse>
    {
        public override void Configure()
        {
            Post("/{Id}/payment/cancel");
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

            // Read the seats first: releasing the order removes its tickets.
            var seats = await db.Tickets
                .Where(t => t.OrderId == order.Id)
                .OrderBy(t => t.Seating)
                .Select(t => new { t.MovieScreeningId, t.Seating })
                .ToListAsync(ct);

            await payments.ReconcileAsync(order, releaseIfUnpaid: true, ct);

            var movieScreeningId = seats.Select(s => (int?)s.MovieScreeningId).FirstOrDefault();

            await Send.OkAsync(new OrderPaymentResponse(order.Id, order.Status, movieScreeningId, seats.Select(s => s.Seating).ToList()), ct);
        }

        private static bool OrderExists([NotNullWhen(true)] Order? order) => order.IsPresent();

        // Only the order's owner (or an admin) may cancel its payment.
        private bool CanAccessOrder(Order order) => User.CanAccessDataOf(order.UserId);
    }
}
