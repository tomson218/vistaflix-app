using backend.Services;
using backend.Domain;
using backend.Domain.Movies;
using FastEndpoints;
using System.Diagnostics.CodeAnalysis;

namespace backend.Features.Movies.GetMovie
{
    public class GetMovieEndpoint(VistaFlixContext db) : Endpoint<GetMovieRequest, GetMovieResponse>
    {
        public override void Configure()
        {
            Get("/{Id}");
            Group<MoviesGroup>();
        }

        public override async Task HandleAsync(GetMovieRequest request, CancellationToken ct)
        {
            var movie = await db.Movies.FindAsync(request.Id);

            if (!MovieExists(movie))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            await Send.OkAsync(new GetMovieResponse(movie.Id, movie.Adult, movie.BackdropPath, movie.Title,  movie.OriginalLanguage,  movie.OriginalTitle,  movie.Overview, 
                movie.PosterPath, movie.MediaType, movie.Genres, movie.Popularity, movie.ReleaseDate, movie.Video, movie.VoteAverage, movie.VoteCount), ct);
        }

        private static bool MovieExists([NotNullWhen(true)] Movie? movie) => movie.IsPresent();
    }
}

