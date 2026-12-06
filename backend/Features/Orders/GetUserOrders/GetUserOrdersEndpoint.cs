using backend.Domain;
using backend.Domain.Orders;
using backend.Services;
using backend.Shared.Pagination;
using FastEndpoints;

namespace backend.Features.Orders.GetUserOrders
{
    /// <summary>Returns one page of a user's paid orders, newest first.</summary>
    public class GetUserOrdersEndpoint(VistaFlixContext db) : Endpoint<GetUserOrdersRequest, GetUserOrdersResponse>
    {
        public override void Configure()
        {
            Get("/users/{Id}");
            Group<OrdersGroup>();
        }

        public override async Task HandleAsync(GetUserOrdersRequest req, CancellationToken ct)
        {
            if (!CanAccessOrdersOf(req.Id))
            {
                await Send.ForbiddenAsync(ct);
                return;
            }

            var (orders, pageInfo) = await db.Orders
                .Where(o => o.UserId == req.Id)
                .Where(o => o.Status == OrderStatus.Paid)
                .OrderByDescending(o => o.CreatedAt)
                .ThenByDescending(o => o.Id)
                .Select(o => new GetUserOrdersResponse.OrderDto(o.Id, o.TotalAmount, o.UserId, o.CreatedAt, o.Tickets.Count))
                .ToPageAsync(req, ct);

            await Send.OkAsync(new GetUserOrdersResponse(orders, pageInfo), ct);
        }

        // Users see only their own orders; admins see everyone's.
        private bool CanAccessOrdersOf(int userId) => User.CanAccessDataOf(userId);
    }
}
