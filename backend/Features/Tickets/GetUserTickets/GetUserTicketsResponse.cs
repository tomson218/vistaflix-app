using backend.Shared.Pagination;

namespace backend.Features.Tickets.GetUserTickets
{
    public record GetUserTicketsResponse(List<GetUserTicketsResponse.TicketDto> Items, PageInfo PageInfo)
    {
        /// <summary>A ticket with the screening and movie it is for, so a ticket list needs no extra requests.</summary>
        /// <param name="Amount">Price paid for the ticket, in grosze (1 PLN = 100 grosze).</param>
        public record TicketDto(
            int Id,
            int OrderId,
            string Seating,
            int Amount,
            int MovieScreeningId,
            string ScreeningName,
            string CinemaHall,
            DateTime ScreeningDateTime,
            int MovieId,
            string MovieTitle,
            string PosterPath);
    }
}
