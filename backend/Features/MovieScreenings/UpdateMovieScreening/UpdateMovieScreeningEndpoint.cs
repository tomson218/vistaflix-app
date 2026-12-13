using backend.Domain;
using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Users;
using backend.Features.MovieScreenings.CreateMovieScreening;
using backend.Services;
using FastEndpoints;
using System.Diagnostics.CodeAnalysis;

namespace backend.Features.MovieScreenings.UpdateMovieScreening
{
    /// <summary>
    /// Changes a screening (admins only). Allowed even when tickets are sold, e.g. to move it to another hall;
    /// the tickets stay attached to the screening.
    /// </summary>
    public class UpdateMovieScreeningEndpoint(VistaFlixContext db) : Endpoint<UpdateMovieScreeningRequest>
    {
        public override void Configure()
        {
            Put("/{Id}");
            Group<MovieScreeningsGroup>();
            Roles(nameof(UserRole.Admin));
            Description(x => x.Produces(204).Produces(403).Produces(404));
        }

        public override async Task HandleAsync(UpdateMovieScreeningRequest req, CancellationToken ct)
        {
            var screening = await db.MovieScreenings.FindAsync([req.Id], ct);

            if (!ScreeningExists(screening))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            var movie = await db.Movies.FindAsync([req.MovieId], ct);

            if (!MovieExists(movie))
            {
                AddError(x => x.MovieId, CreateMovieScreeningEndpoint.UnknownMovieMessage);
                await Send.ErrorsAsync(cancellation: ct);
                return;
            }

            // Set the navigation, not only MovieId: its default is a new, empty Movie that EF would insert.
            screening.Movie = movie;
            screening.Name = req.Name.Trim();
            screening.Description = req.Description.Trim();
            screening.CinemaHall = req.CinemaHall.Trim();
            // PostgreSQL only stores UTC dates.
            screening.ScreeningDateTime = req.ScreeningDateTime.ToUniversalTime();
            screening.TicketPrice = req.TicketPrice;
            await db.SaveChangesAsync(ct);

            await Send.NoContentAsync(ct);
        }

        private static bool ScreeningExists([NotNullWhen(true)] MovieScreening? screening) => screening.IsPresent();

        private static bool MovieExists([NotNullWhen(true)] Movie? movie) => movie.IsPresent();
    }
}
