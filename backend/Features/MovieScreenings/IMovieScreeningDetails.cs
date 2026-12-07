namespace backend.Features.MovieScreenings
{
    /// <summary>The screening fields an admin edits.</summary>
    public interface IMovieScreeningDetails
    {
        int MovieId { get; }
        string Name { get; }
        string Description { get; }
        string CinemaHall { get; }
        DateTime ScreeningDateTime { get; }
        /// <summary>Price of one ticket in grosze.</summary>
        int TicketPrice { get; }
    }
}
