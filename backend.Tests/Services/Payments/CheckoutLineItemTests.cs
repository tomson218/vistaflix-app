using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Services.Payments;

namespace backend.Tests.Services.Payments
{
    public class CheckoutLineItemTests
    {
        private const string FrontendUrl = "http://localhost:5173";

        private static MovieScreening Screening() => new()
        {
            Name = "Matinee",
            CinemaHall = "Hall A",
            // 11:30 UTC in winter is 12:30 in Warsaw (UTC+1).
            ScreeningDateTime = new DateTime(2026, 12, 7, 11, 30, 0, DateTimeKind.Utc),
            Movie = new Movie { Title = "Paper Moon Robots" },
        };

        [Fact]
        public void Name_JoinsTheMovieAndTheScreening()
        {
            var result = CheckoutLineItem.Name(Screening());

            var expected = "Paper Moon Robots · Matinee";
            Assert.Equal(expected, result);
        }

        [Fact]
        public void Description_UsesTheCinemasLocalTimeAndListsTheSeats()
        {
            var result = CheckoutLineItem.Description(Screening(), ["A1", "A2", "A3"]);

            var expected = "Monday, December 7, 2026 · 12:30 PM · Hall A · Seats A1, A2, A3";
            Assert.Equal(expected, result);
        }

        [Fact]
        public void Description_SaysSeatForASingleSeat()
        {
            var result = CheckoutLineItem.Description(Screening(), ["D6"]);

            var expected = "· Seat D6";
            Assert.EndsWith(expected, result);
        }

        [Fact]
        public void ImageUrl_PrefixesATmdbPosterPath()
        {
            const string posterPath = "/poster.jpg";
            var movie = new Movie { PosterPath = posterPath };

            var result = CheckoutLineItem.ImageUrl(movie, FrontendUrl);

            var expected = $"{CheckoutLineItem.TmdbPosterBaseUrl}{posterPath}";
            Assert.Equal(expected, result);
        }

        [Fact]
        public void ImageUrl_KeepsAFullUrl()
        {
            const string fullUrl = "https://example.com/poster.jpg";
            var movie = new Movie { PosterPath = fullUrl };

            var result = CheckoutLineItem.ImageUrl(movie, FrontendUrl);

            var expected = fullUrl;
            Assert.Equal(expected, result);
        }

        [Fact]
        public void ImageUrl_FallsBackToTheCinemaHallPhoto()
        {
            var movie = new Movie { PosterPath = "" };

            var result = CheckoutLineItem.ImageUrl(movie, FrontendUrl);

            var expected = $"{FrontendUrl}{CheckoutLineItem.FallbackImagePath}";
            Assert.Equal(expected, result);
        }
    }
}
