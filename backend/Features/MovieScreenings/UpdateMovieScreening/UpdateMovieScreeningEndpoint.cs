using backend.Domain;
using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Users;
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
                AddError(x => x.MovieId, MovieScreeningMessages.UnknownMovie);
                await Send.ErrorsAsync(cancellation: ct);
                return;
            }

            req.ApplyTo(screening, movie);
            await db.SaveChangesAsync(ct);

            await Send.NoContentAsync(ct);
        }

        private static bool ScreeningExists([NotNullWhen(true)] MovieScreening? screening) => screening.IsPresent();

        private static bool MovieExists([NotNullWhen(true)] Movie? movie) => movie.IsPresent();
    }
}
