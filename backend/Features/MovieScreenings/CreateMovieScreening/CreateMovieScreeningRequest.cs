namespace backend.Features.MovieScreenings.CreateMovieScreening
{
    public record CreateMovieScreeningRequest(
        int MovieId,
        string Name,
        string Description,
        string CinemaHall,
        DateTime ScreeningDateTime,
        int TicketPrice) : IMovieScreeningDetails;
}
