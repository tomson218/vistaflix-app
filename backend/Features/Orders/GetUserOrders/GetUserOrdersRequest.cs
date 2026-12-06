using backend.Shared.Pagination;

namespace backend.Features.Orders.GetUserOrders
{
    public record GetUserOrdersRequest(int Id) : PagedRequest;
}
