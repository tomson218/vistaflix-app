using backend.Domain.Movies;
using backend.Shared.Pagination;

namespace backend.Features.Movies.GetAllMovies
{
    public record GetAllMoviesResponse(List<GetAllMoviesResponse.MovieDto> Items, PageInfo PageInfo)
    {
        public record MovieDto(int Id, bool Adult, string BackdropPath, string Title, string OriginalLanguage, string OriginalTitle, string Overview, string PosterPath,
            string MediaType, List<Genre> Genres, double Popularity, DateTime ReleaseDate, bool Video, double VoteAverage, int VoteCount);
    }
}
