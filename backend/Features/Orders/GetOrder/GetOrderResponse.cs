using backend.Domain.Orders;

namespace backend.Features.Orders.GetOrder
{
    public record GetOrderResponse(int Id, int TotalAmount, int UserId, DateTime CreatedAt, OrderStatus Status);
}
