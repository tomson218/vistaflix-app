namespace backend.Features.Tickets.GetUserTickets
{
    /// <summary>Whether a ticket's screening is still ahead or already over. Sent by name, e.g. "Upcoming".</summary>
    public enum TicketPeriod
    {
        Upcoming,
        Past
    }
}
