using backend.Shared.Pagination;

namespace backend.Features.MovieScreenings.GetAllMovieScreenings
{
    public record GetAllMovieScreeningsResponse(List<GetAllMovieScreeningsResponse.MovieScreeningDto> Items, PageInfo PageInfo)
    {
        public record MovieScreeningDto(int Id, int MovieId, string Name, string Description, string CinemaHall, DateTime ScreeningDateTime, int TicketPrice);
    }
}
