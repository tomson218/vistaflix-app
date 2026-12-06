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
            Assert.Equal("Paper Moon Robots · Matinee", CheckoutLineItem.Name(Screening()));
        }

        [Fact]
        public void Description_UsesTheCinemasLocalTimeAndListsTheSeats()
        {
            var description = CheckoutLineItem.Description(Screening(), ["A1", "A2", "A3"]);

            Assert.Equal("Monday, December 7, 2026 · 12:30 PM · Hall A · Seats A1, A2, A3", description);
        }

        [Fact]
        public void Description_SaysSeatForASingleSeat()
        {
            var description = CheckoutLineItem.Description(Screening(), ["D6"]);

            Assert.EndsWith("· Seat D6", description);
        }

        [Fact]
        public void ImageUrl_PrefixesATmdbPosterPath()
        {
            var movie = new Movie { PosterPath = "/poster.jpg" };

            Assert.Equal("https://image.tmdb.org/t/p/w500/poster.jpg", CheckoutLineItem.ImageUrl(movie, FrontendUrl));
        }

        [Fact]
        public void ImageUrl_KeepsAFullUrl()
        {
            var movie = new Movie { PosterPath = "https://example.com/poster.jpg" };

            Assert.Equal("https://example.com/poster.jpg", CheckoutLineItem.ImageUrl(movie, FrontendUrl));
        }

        [Fact]
        public void ImageUrl_FallsBackToTheCinemaHallPhoto()
        {
            var movie = new Movie { PosterPath = "" };

            Assert.Equal($"{FrontendUrl}/cinema-hall.jpg", CheckoutLineItem.ImageUrl(movie, FrontendUrl));
        }
    }
}
