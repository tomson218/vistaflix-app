using backend.Domain;
using backend.Domain.Users;
using backend.Shared.Pagination;
using FastEndpoints;

namespace backend.Features.Tickets.GetAllTickets
{
    /// <summary>Returns one page of all tickets (admins only).</summary>
    public class GetAllTicketsEndpoint(VistaFlixContext db) : Endpoint<GetAllTicketsRequest, GetAllTicketsResponse>
    {
        public override void Configure()
        {
            Get("");
            Group<TicketsGroup>();
            Roles(nameof(UserRole.Admin));
        }

        public override async Task HandleAsync(GetAllTicketsRequest req, CancellationToken ct)
        {
            var (tickets, pageInfo) = await db.Tickets
                .OrderBy(t => t.Id)
                .Select(t => new GetAllTicketsResponse.TicketDto(t.Id, t.OrderId, t.MovieScreeningId, t.Seating))
                .ToPageAsync(req, ct);

            await Send.OkAsync(new GetAllTicketsResponse(tickets, pageInfo), ct);
        }
    }
}
