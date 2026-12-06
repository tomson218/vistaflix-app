using backend.Domain;
using backend.Features.Orders;
using backend.Services;
using FastEndpoints;
using System.Diagnostics.CodeAnalysis;
using Order = backend.Domain.Orders.Order;

namespace backend.Features.Orders.GetOrder
{
    public class GetOrderEndpoint(VistaFlixContext db) : Endpoint<GetOrderRequest, GetOrderResponse>
    {
        public override void Configure()
        {
            Get("/{Id}");
            Group<OrdersGroup>();
        }

        public override async Task HandleAsync(GetOrderRequest req, CancellationToken ct)
        {
            var order = await db.Orders.FindAsync(req.Id);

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

            await Send.OkAsync(new GetOrderResponse(order.Id, order.TotalAmount, order.UserId, order.CreatedAt, order.Status), ct);
        }

        private static bool OrderExists([NotNullWhen(true)] Order? order) => order.IsPresent();

        // Only the order's owner (or an admin) may see it.
        private bool CanAccessOrder(Order order) => User.CanAccessDataOf(order.UserId);
    }
}
