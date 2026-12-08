using backend.Domain;
using backend.Domain.MovieScreenings;
using backend.Domain.Users;
using backend.Services;
using FastEndpoints;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics.CodeAnalysis;

namespace backend.Features.MovieScreenings.DeleteMovieScreening
{
    /// <summary>
    /// Removes a screening (admins only). Refused while it has tickets, so customers never lose
    /// a ticket they hold or paid for.
    /// </summary>
    public class DeleteMovieScreeningEndpoint(VistaFlixContext db) : Endpoint<DeleteMovieScreeningRequest>
    {
        public const string HasTicketsMessage = "This screening has sold or reserved tickets, so it can't be deleted.";

        public override void Configure()
        {
            Delete("/{Id}");
            Group<MovieScreeningsGroup>();
            Roles(nameof(UserRole.Admin));
            Description(x => x.Produces(204).Produces(403).Produces(404).ProducesProblemDetails(409));
        }

        public override async Task HandleAsync(DeleteMovieScreeningRequest req, CancellationToken ct)
        {
            var screening = await db.MovieScreenings.FindAsync([req.Id], ct);

            if (!ScreeningExists(screening))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            if (await HasTicketsAsync(screening.Id, ct))
            {
                AddError(HasTicketsMessage);
                await Send.ErrorsAsync(StatusCodes.Status409Conflict, ct);
                return;
            }

            db.MovieScreenings.Remove(screening);
            await db.SaveChangesAsync(ct);

            await Send.NoContentAsync(ct);
        }

        private Task<bool> HasTicketsAsync(int screeningId, CancellationToken ct) =>
            db.Tickets.AnyAsync(ticket => ticket.MovieScreeningId == screeningId, ct);

        private static bool ScreeningExists([NotNullWhen(true)] MovieScreening? screening) => screening.IsPresent();
    }
}
