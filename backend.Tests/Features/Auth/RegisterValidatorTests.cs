using backend.Features.Auth.Register;

namespace backend.Tests.Features.Auth
{
    public class RegisterValidatorTests
    {
        private readonly RegisterValidator validator = new();

        private static RegisterRequest ValidRequest() =>
            new("Jan", "Kowalski", "jan@example.com", "Secret123!", "+48 600 100 200");

        [Fact]
        public void AcceptsAValidRequest()
        {
            var request = ValidRequest();

            var result = validator.Validate(request);

            Assert.True(result.IsValid);
        }

        [Theory]
        [InlineData("not-an-email")]
        [InlineData("")]
        public void RejectsAnInvalidEmail(string email)
        {
            var request = ValidRequest() with { Email = email };

            var result = validator.Validate(request);

            var expected = nameof(RegisterRequest.Email);
            Assert.Contains(result.Errors, error => error.PropertyName == expected);
        }

        [Fact]
        public void RejectsAPasswordShorterThanEightCharacters()
        {
            var request = ValidRequest() with { Password = "Short1!" };

            var result = validator.Validate(request);

            var expected = nameof(RegisterRequest.Password);
            Assert.Contains(result.Errors, error => error.PropertyName == expected);
        }

        [Fact]
        public void RejectsAMissingName()
        {
            var request = ValidRequest() with { FirstName = "", LastName = "" };

            var result = validator.Validate(request);

            string[] expected = [nameof(RegisterRequest.FirstName), nameof(RegisterRequest.LastName)];
            Assert.Equal(expected, result.Errors.Select(error => error.PropertyName));
        }
    }
}
