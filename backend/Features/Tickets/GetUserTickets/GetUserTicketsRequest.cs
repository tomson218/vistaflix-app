using backend.Shared.Pagination;

namespace backend.Features.Tickets.GetUserTickets
{
    public record GetUserTicketsRequest(int Id) : PagedRequest
    {
        /// <summary>Only tickets whose screening is upcoming, or only past ones. Omit for all tickets.</summary>
        public TicketPeriod? Period { get; init; }

        /// <summary>Only tickets bought in this order.</summary>
        public int? OrderId { get; init; }
    }
}
