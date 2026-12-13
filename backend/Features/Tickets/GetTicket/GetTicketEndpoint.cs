using backend.Domain;
using backend.Services;
using FastEndpoints;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics.CodeAnalysis;

namespace backend.Features.Tickets.GetTicket
{
    public class GetTicketEndpoint(VistaFlixContext db) : Endpoint<GetTicketRequest, GetTicketResponse>
    {
        public override void Configure()
        {
            Get("/{Id}");
            Group<TicketsGroup>();
        }

        public override async Task HandleAsync(GetTicketRequest req, CancellationToken ct)
        {
            var ticket = await db.Tickets
                .Where(t => t.Id == req.Id)
                .Select(t => new TicketWithOwner(t.Id, t.OrderId, t.MovieScreeningId, t.Seating, t.Order.UserId))
                .SingleOrDefaultAsync(ct);

            if (!TicketExists(ticket))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            if (!CanAccessTicket(ticket))
            {
                await Send.ForbiddenAsync(ct);
                return;
            }

            await Send.OkAsync(new GetTicketResponse(ticket.Id, ticket.OrderId, ticket.MovieScreeningId, ticket.Seating), ct);
        }

        private static bool TicketExists([NotNullWhen(true)] TicketWithOwner? ticket) => ticket.IsPresent();

        // Only the ticket's owner (or an admin) may see it.
        private bool CanAccessTicket(TicketWithOwner ticket) => User.CanAccessDataOf(ticket.OwnerId);

        // The ticket together with the id of the user whose order it belongs to.
        private record TicketWithOwner(int Id, int OrderId, int MovieScreeningId, string Seating, int OwnerId);
    }
}
