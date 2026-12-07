using backend.Domain.Movies;
using backend.Shared.Time;

namespace backend.Features.Movies
{
    public static class MovieDetailsExtensions
    {
        /// <summary>Copies the admin-edited fields onto the film, trimmed and with the release date in UTC.</summary>
        public static void ApplyTo(this IMovieDetails details, Movie movie)
        {
            movie.Title = details.Title.Trim();
            movie.OriginalTitle = details.OriginalTitle.Trim();
            movie.OriginalLanguage = details.OriginalLanguage;
            movie.Overview = details.Overview.Trim();
            movie.Genres = [.. details.Genres];
            movie.ReleaseDate = UtcDateTime.From(details.ReleaseDate.Date);
            movie.PosterPath = details.PosterPath.Trim();
            movie.BackdropPath = details.BackdropPath.Trim();
            movie.Adult = details.Adult;
        }
    }
}
