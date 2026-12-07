using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Shared.Time;

namespace backend.Features.MovieScreenings
{
    public static class MovieScreeningDetailsExtensions
    {
        /// <summary>Copies the admin-edited fields onto the screening, trimmed and with the time in UTC.</summary>
        public static void ApplyTo(this IMovieScreeningDetails details, MovieScreening screening, Movie movie)
        {
            // Set the navigation, not only MovieId: its default is a new, empty Movie that EF would insert.
            screening.Movie = movie;
            screening.Name = details.Name.Trim();
            screening.Description = details.Description.Trim();
            screening.CinemaHall = details.CinemaHall.Trim();
            screening.ScreeningDateTime = UtcDateTime.From(details.ScreeningDateTime);
            screening.TicketPrice = details.TicketPrice;
        }
    }
}
