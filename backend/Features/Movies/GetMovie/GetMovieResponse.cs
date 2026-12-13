using backend.Domain.Movies;

namespace backend.Features.Movies.GetMovie
{
    public record GetMovieResponse(int Id, bool Adult, string BackdropPath, string Title, string OriginalLanguage, string OriginalTitle, string Overview, string PosterPath, 
        string MediaType, List<Genre> Genres, double Popularity, DateTime ReleaseDate, bool Video, double VoteAverage, int VoteCount);
}
