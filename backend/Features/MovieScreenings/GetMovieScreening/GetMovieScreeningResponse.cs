namespace backend.Features.MovieScreenings.GetMovieScreening
{
    public record GetMovieScreeningResponse(int Id, int MovieId, string Name, string Description, string CinemaHall, DateTime ScreeningDateTime, int TicketPrice);
}
