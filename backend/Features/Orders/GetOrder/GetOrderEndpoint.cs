using backend.Domain;
using backend.Features.Orders;
using backend.Services;
using FastEndpoints;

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

            if (order.IsMissing())
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            var canAccessData = User.CanAccessDataOf(order.UserId);


            if (!canAccessData)
            {
                await Send.ForbiddenAsync(ct);
                return;
            }

            await Send.OkAsync(new GetOrderResponse(order.Id, order.TotalAmount, order.UserId, order.CreatedAt), ct);
        }
    }
}
