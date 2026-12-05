namespace backend.Features.Tickets.GetTicket
{
    public record GetTicketResponse(int Id, int OrderId, int MovieScreeningId, string Seating);
}
