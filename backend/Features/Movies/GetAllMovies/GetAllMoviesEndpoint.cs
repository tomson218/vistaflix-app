using backend.Domain;
using backend.Shared.Pagination;
using FastEndpoints;

namespace backend.Features.Movies.GetAllMovies
{
    /// <summary>Returns one page of movies, ordered by title.</summary>
    public class GetAllMoviesEndpoint(VistaFlixContext db) : Endpoint<GetAllMoviesRequest, GetAllMoviesResponse>
    {
        public override void Configure()
        {
            Get("");
            Group<MoviesGroup>();
        }

        public override async Task HandleAsync(GetAllMoviesRequest req, CancellationToken ct)
        {
            var (movies, pageInfo) = await db.Movies
                .OrderBy(m => m.Title)
                .ThenBy(m => m.Id)
                .Select(m => new GetAllMoviesResponse.MovieDto(m.Id, m.Adult, m.BackdropPath, m.Title, m.OriginalLanguage, m.OriginalTitle, m.Overview, m.PosterPath,
                    m.MediaType, m.Genres, m.Popularity, m.ReleaseDate, m.Video, m.VoteAverage, m.VoteCount))
                .ToPageAsync(req, ct);

            await Send.OkAsync(new GetAllMoviesResponse(movies, pageInfo), ct);
        }
    }
}
