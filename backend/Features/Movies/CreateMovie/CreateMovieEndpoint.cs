using backend.Domain;
using backend.Domain.Movies;
using backend.Domain.Users;
using FastEndpoints;

namespace backend.Features.Movies.CreateMovie
{
    /// <summary>Adds a film to the catalogue (admins only).</summary>
    public class CreateMovieEndpoint(VistaFlixContext db) : Endpoint<CreateMovieRequest, CreateMovieResponse>
    {
        public override void Configure()
        {
            Post("");
            Group<MoviesGroup>();
            Roles(nameof(UserRole.Admin));
            Description(x => x.Produces<CreateMovieResponse>(201).Produces(403));
        }

        public override async Task HandleAsync(CreateMovieRequest req, CancellationToken ct)
        {
            // A new film has no ratings yet; those come from the data import.
            var movie = new Movie { MediaType = "movie" };
            req.ApplyTo(movie);

            db.Movies.Add(movie);
            await db.SaveChangesAsync(ct);

            await Send.ResponseAsync(new CreateMovieResponse(movie.Id), StatusCodes.Status201Created, ct);
        }
    }
}
