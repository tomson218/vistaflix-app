using backend.Domain;
using backend.Domain.Movies;
using backend.Domain.Users;
using backend.Services;
using FastEndpoints;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics.CodeAnalysis;

namespace backend.Features.Movies.DeleteMovie
{
    /// <summary>
    /// Removes a film and its screenings (admins only). Refused while any of its screenings has tickets,
    /// so customers never lose a ticket they hold or paid for.
    /// </summary>
    public class DeleteMovieEndpoint(VistaFlixContext db) : Endpoint<DeleteMovieRequest>
    {
        public const string HasTicketsMessage = "This film has screenings with sold or reserved tickets, so it can't be deleted.";

        public override void Configure()
        {
            Delete("/{Id}");
            Group<MoviesGroup>();
            Roles(nameof(UserRole.Admin));
            Description(x => x.Produces(204).Produces(403).Produces(404).ProducesProblemDetails(409));
        }

        public override async Task HandleAsync(DeleteMovieRequest req, CancellationToken ct)
        {
            var movie = await db.Movies.FindAsync([req.Id], ct);

            if (!MovieExists(movie))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            if (await HasTicketsAsync(movie.Id, ct))
            {
                AddError(HasTicketsMessage);
                await Send.ErrorsAsync(StatusCodes.Status409Conflict, ct);
                return;
            }

            // The database deletes the film's screenings with it (cascade).
            db.Movies.Remove(movie);
            await db.SaveChangesAsync(ct);

            await Send.NoContentAsync(ct);
        }

        private Task<bool> HasTicketsAsync(int movieId, CancellationToken ct) =>
            db.Tickets.AnyAsync(ticket => ticket.MovieScreening.MovieId == movieId, ct);

        private static bool MovieExists([NotNullWhen(true)] Movie? movie) => movie.IsPresent();
    }
}
