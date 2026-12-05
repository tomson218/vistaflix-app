using backend.Shared.Pagination;

namespace backend.Features.Tickets.GetAllTickets
{
    public record GetAllTicketsResponse(List<GetAllTicketsResponse.TicketDto> Items, PageInfo PageInfo)
    {
        public record TicketDto(int Id, int OrderId, int MovieScreeningId, string Seating);
    }
}
