using backend.Domain.Orders;
using backend.Shared.Pagination;

namespace backend.Features.Orders.GetAllOrders
{
    public record GetAllOrdersResponse(List<GetAllOrdersResponse.OrderDto> Items, PageInfo PageInfo)
    {
        public record OrderDto(int Id, int TotalAmount, int UserId, DateTime CreatedAt, OrderStatus Status);
    }
}
