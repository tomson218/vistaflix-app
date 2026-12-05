using backend.Domain;
using backend.Domain.Users;
using backend.Shared.Pagination;
using FastEndpoints;

namespace backend.Features.Orders.GetAllOrders
{
    /// <summary>Returns one page of all orders, newest first (admins only).</summary>
    public class GetAllOrdersEndpoint(VistaFlixContext db) : Endpoint<GetAllOrdersRequest, GetAllOrdersResponse>
    {
        public override void Configure()
        {
            Get("");
            Group<OrdersGroup>();
            Roles(nameof(UserRole.Admin));
        }

        public override async Task HandleAsync(GetAllOrdersRequest req, CancellationToken ct)
        {
            var (orders, pageInfo) = await db.Orders
                .OrderByDescending(o => o.CreatedAt)
                .ThenByDescending(o => o.Id)
                .Select(o => new GetAllOrdersResponse.OrderDto(o.Id, o.TotalAmount, o.UserId, o.CreatedAt, o.Status))
                .ToPageAsync(req, ct);

            await Send.OkAsync(new GetAllOrdersResponse(orders, pageInfo), ct);
        }
    }
}
