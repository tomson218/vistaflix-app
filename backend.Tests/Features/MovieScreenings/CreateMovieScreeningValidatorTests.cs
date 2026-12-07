using backend.Features.MovieScreenings;
using backend.Features.MovieScreenings.CreateMovieScreening;

namespace backend.Tests.Features.MovieScreenings
{
    public class CreateMovieScreeningValidatorTests
    {
        private readonly CreateMovieScreeningValidator validator = new();

        private static CreateMovieScreeningRequest ValidRequest() =>
            new(1, "Evening Premiere", "Prime-time screening in our main hall.", "Hall A",
                new DateTime(2026, 12, 24, 18, 45, 0, DateTimeKind.Utc), 2900);

        [Fact]
        public void AcceptsAValidScreening()
        {
            var request = ValidRequest();

            var result = validator.Validate(request);

            Assert.True(result.IsValid);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-1)]
        public void RejectsAFilmIdBelowOne(int movieId)
        {
            var request = ValidRequest() with { MovieId = movieId };

            var result = validator.Validate(request);

            var expected = nameof(CreateMovieScreeningRequest.MovieId);
            Assert.Contains(result.Errors, error => error.PropertyName == expected);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(MovieScreeningDetailsValidator<CreateMovieScreeningRequest>.MaxTicketPrice + 1)]
        public void RejectsATicketPriceOutsideTheRange(int ticketPrice)
        {
            var request = ValidRequest() with { TicketPrice = ticketPrice };

            var result = validator.Validate(request);

            var expected = nameof(CreateMovieScreeningRequest.TicketPrice);
            Assert.Contains(result.Errors, error => error.PropertyName == expected);
        }

        [Fact]
        public void RejectsAMissingHall()
        {
            var request = ValidRequest() with { CinemaHall = "" };

            var result = validator.Validate(request);

            var expected = nameof(CreateMovieScreeningRequest.CinemaHall);
            Assert.Contains(result.Errors, error => error.PropertyName == expected);
        }
    }
}
