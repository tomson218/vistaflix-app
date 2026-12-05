namespace backend.Features.MovieScreenings.GetMovieScreeningSeats
{
    /// <param name="TakenSeats">Labels of seats that are sold or held for a payment in progress, e.g. "A5".</param>
    public record GetMovieScreeningSeatsResponse(List<string> TakenSeats);
}
