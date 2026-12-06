using System.Globalization;
using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Shared.Time;

namespace backend.Services.Payments
{
    /// <summary>What Stripe's payment page shows for the tickets: name, description and a picture.</summary>
    public static class CheckoutLineItem
    {
        private const string TmdbPosterBaseUrl = "https://image.tmdb.org/t/p/w500";
        // frontend/public/cinema-hall.jpg, for movies without a poster.
        private const string FallbackImagePath = "/cinema-hall.jpg";

        // The same wording as the app, e.g. "Monday, December 7, 2026" and "12:30 PM".
        private static readonly CultureInfo AppCulture = CultureInfo.GetCultureInfo("en-US");

        /// <summary>"Paper Moon Robots · Matinee"</summary>
        public static string Name(MovieScreening screening) => $"{screening.Movie.Title} · {screening.Name}";

        /// <summary>"Monday, December 7, 2026 · 12:30 PM · Hall A · Seats A1, A2, A3", in the cinema's local time.</summary>
        public static string Description(MovieScreening screening, IReadOnlyList<string> seats)
        {
            var startsAt = CinemaTime.ToLocal(screening.ScreeningDateTime);
            var date = startsAt.ToString("dddd, MMMM d, yyyy", AppCulture);
            var time = startsAt.ToString("h:mm tt", AppCulture);
            var isSingleSeat = seats.Count == 1;
            var seatLabel = isSingleSeat ? "Seat" : "Seats";

            return $"{date} · {time} · {screening.CinemaHall} · {seatLabel} {string.Join(", ", seats)}";
        }

        /// <summary>
        /// The movie's poster, or a photo of the cinema hall when it has none.
        /// Stripe loads the image itself, so it has to be a public URL.
        /// </summary>
        public static string ImageUrl(Movie movie, string frontendBaseUrl)
        {
            var posterPath = movie.PosterPath;

            if (posterPath.IsBlank())
                return $"{frontendBaseUrl}{FallbackImagePath}";

            var isFullUrl = posterPath.StartsWith("http", StringComparison.OrdinalIgnoreCase);

            return isFullUrl ? posterPath : $"{TmdbPosterBaseUrl}{posterPath}";
        }
    }
}
