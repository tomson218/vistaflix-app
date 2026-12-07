using backend.Domain.Movies;

namespace backend.Features.Movies.CreateMovie
{
    public record CreateMovieRequest(
        string Title,
        string OriginalTitle,
        string OriginalLanguage,
        string Overview,
        List<Genre> Genres,
        DateTime ReleaseDate,
        string PosterPath,
        string BackdropPath,
        bool Adult) : IMovieDetails;
}
