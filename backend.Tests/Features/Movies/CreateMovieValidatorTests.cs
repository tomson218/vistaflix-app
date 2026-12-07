using backend.Domain.Movies;
using backend.Features.Movies;
using backend.Features.Movies.CreateMovie;

namespace backend.Tests.Features.Movies
{
    public class CreateMovieValidatorTests
    {
        private readonly CreateMovieValidator validator = new();

        private static CreateMovieRequest ValidRequest() =>
            new("Northbound", "Na Północ", "pl", "A courier races across a frozen border.", [Genre.ACTION, Genre.THRILLER],
                new DateTime(2026, 10, 23, 0, 0, 0, DateTimeKind.Utc), "", "", false);

        [Fact]
        public void AcceptsAValidFilm()
        {
            var request = ValidRequest();

            var result = validator.Validate(request);

            Assert.True(result.IsValid);
        }

        [Fact]
        public void RejectsAMissingTitle()
        {
            var request = ValidRequest() with { Title = "" };

            var result = validator.Validate(request);

            var expected = nameof(CreateMovieRequest.Title);
            Assert.Contains(result.Errors, error => error.PropertyName == expected);
        }

        [Theory]
        [InlineData("EN")]
        [InlineData("eng")]
        [InlineData("")]
        public void RejectsALanguageThatIsNotATwoLetterCode(string language)
        {
            var request = ValidRequest() with { OriginalLanguage = language };

            var result = validator.Validate(request);

            var expected = MovieDetailsValidator<CreateMovieRequest>.LanguageCodeMessage;
            Assert.Contains(result.Errors, error => error.ErrorMessage == expected);
        }

        [Fact]
        public void RejectsAFilmWithoutGenres()
        {
            var request = ValidRequest() with { Genres = [] };

            var result = validator.Validate(request);

            var expected = nameof(CreateMovieRequest.Genres);
            Assert.Contains(result.Errors, error => error.PropertyName == expected);
        }

        [Fact]
        public void RejectsTheSameGenreTwice()
        {
            var request = ValidRequest() with { Genres = [Genre.DRAMA, Genre.DRAMA] };

            var result = validator.Validate(request);

            var expected = MovieDetailsValidator<CreateMovieRequest>.DuplicateGenresMessage;
            Assert.Contains(result.Errors, error => error.ErrorMessage == expected);
        }

        [Fact]
        public void RejectsAnUnknownGenre()
        {
            var request = ValidRequest() with { Genres = [(Genre)999] };

            var result = validator.Validate(request);

            Assert.False(result.IsValid);
        }
    }
}
