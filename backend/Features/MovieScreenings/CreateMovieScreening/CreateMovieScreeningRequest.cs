namespace backend.Features.MovieScreenings.CreateMovieScreening
{
    /// <param name="TicketPrice">Price of one ticket in grosze.</param>
    public record CreateMovieScreeningRequest(
        int MovieId,
        string Name,
        string Description,
        string CinemaHall,
        DateTime ScreeningDateTime,
        int TicketPrice);
}
