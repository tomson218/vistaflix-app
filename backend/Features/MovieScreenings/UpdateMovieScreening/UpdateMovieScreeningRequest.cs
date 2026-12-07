namespace backend.Features.MovieScreenings.UpdateMovieScreening
{
    public record UpdateMovieScreeningRequest(
        int Id,
        int MovieId,
        string Name,
        string Description,
        string CinemaHall,
        DateTime ScreeningDateTime,
        int TicketPrice) : IMovieScreeningDetails;
}
