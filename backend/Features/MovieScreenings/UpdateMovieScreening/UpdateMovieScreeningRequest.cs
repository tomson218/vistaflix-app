namespace backend.Features.MovieScreenings.UpdateMovieScreening
{
    /// <param name="TicketPrice">Price of one ticket in grosze.</param>
    public record UpdateMovieScreeningRequest(
        int Id,
        int MovieId,
        string Name,
        string Description,
        string CinemaHall,
        DateTime ScreeningDateTime,
        int TicketPrice);
}
