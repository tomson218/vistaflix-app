namespace backend.Features.MovieScreenings.GetMovieScreeningSeats
{
    /// <param name="TakenSeats">Labels of seats that already have a ticket, e.g. "A5".</param>
    public record GetMovieScreeningSeatsResponse(List<string> TakenSeats);
}
