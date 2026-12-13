using backend.Shared.Pagination;

namespace backend.Features.Orders.GetUserOrders
{
    public record GetUserOrdersResponse(List<GetUserOrdersResponse.OrderDto> Items, PageInfo PageInfo)
    {
        /// <param name="TotalAmount">Total price in grosze (1 PLN = 100 grosze).</param>
        /// <param name="TicketCount">Number of tickets bought in the order.</param>
        public record OrderDto(int Id, int TotalAmount, int UserId, DateTime CreatedAt, int TicketCount);
    }
}
