using backend.Domain.Movies;

namespace backend.Features.Movies
{
    /// <summary>The film fields an admin edits; ratings and popularity are left to the data import.</summary>
    public interface IMovieDetails
    {
        string Title { get; }
        string OriginalTitle { get; }
        string OriginalLanguage { get; }
        string Overview { get; }
        List<Genre> Genres { get; }
        DateTime ReleaseDate { get; }
        string PosterPath { get; }
        string BackdropPath { get; }
        bool Adult { get; }
    }
}
