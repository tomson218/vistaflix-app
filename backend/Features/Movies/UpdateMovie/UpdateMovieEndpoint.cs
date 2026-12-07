using backend.Domain;
using backend.Domain.Movies;
using backend.Domain.Users;
using backend.Services;
using FastEndpoints;
using System.Diagnostics.CodeAnalysis;

namespace backend.Features.Movies.UpdateMovie
{
    /// <summary>Changes a film's details (admins only). Ratings and popularity stay as they are.</summary>
    public class UpdateMovieEndpoint(VistaFlixContext db) : Endpoint<UpdateMovieRequest>
    {
        public override void Configure()
        {
            Put("/{Id}");
            Group<MoviesGroup>();
            Roles(nameof(UserRole.Admin));
            Description(x => x.Produces(204).Produces(403).Produces(404));
        }

        public override async Task HandleAsync(UpdateMovieRequest req, CancellationToken ct)
        {
            var movie = await db.Movies.FindAsync([req.Id], ct);

            if (!MovieExists(movie))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            req.ApplyTo(movie);
            await db.SaveChangesAsync(ct);

            await Send.NoContentAsync(ct);
        }

        private static bool MovieExists([NotNullWhen(true)] Movie? movie) => movie.IsPresent();
    }
}
