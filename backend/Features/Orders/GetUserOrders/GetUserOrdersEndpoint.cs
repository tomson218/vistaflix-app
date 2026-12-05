using backend.Domain;
using backend.Services;
using backend.Shared.Pagination;
using FastEndpoints;

namespace backend.Features.Orders.GetUserOrders
{
    /// <summary>Returns one page of a user's orders, newest first.</summary>
    public class GetUserOrdersEndpoint(VistaFlixContext db) : Endpoint<GetUserOrdersRequest, GetUserOrdersResponse>
    {
        public override void Configure()
        {
            Get("/users/{Id}");
            Group<OrdersGroup>();
        }

        public override async Task HandleAsync(GetUserOrdersRequest req, CancellationToken ct)
        {
            var canAccessData = User.CanAccessDataOf(req.Id);

            if (!canAccessData)
            {
                await Send.ForbiddenAsync(ct);
                return;
            }

            var (orders, pageInfo) = await db.Orders
                .Where(o => o.UserId == req.Id)
                .OrderByDescending(o => o.CreatedAt)
                .ThenByDescending(o => o.Id)
                .Select(o => new GetUserOrdersResponse.OrderDto(o.Id, o.TotalAmount, o.UserId, o.CreatedAt, o.Tickets.Count))
                .ToPageAsync(req, ct);

            await Send.OkAsync(new GetUserOrdersResponse(orders, pageInfo), ct);
        }
    }
}
