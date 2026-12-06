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
            Assert.True(validator.Validate(ValidRequest()).IsValid);
        }

        [Theory]
        [InlineData("not-an-email")]
        [InlineData("")]
        public void RejectsAnInvalidEmail(string email)
        {
            var result = validator.Validate(ValidRequest() with { Email = email });

            Assert.Contains(result.Errors, e => e.PropertyName == nameof(RegisterRequest.Email));
        }

        [Fact]
        public void RejectsAPasswordShorterThanEightCharacters()
        {
            var result = validator.Validate(ValidRequest() with { Password = "Short1!" });

            Assert.Contains(result.Errors, e => e.PropertyName == nameof(RegisterRequest.Password));
        }

        [Fact]
        public void RejectsAMissingName()
        {
            var result = validator.Validate(ValidRequest() with { FirstName = "", LastName = "" });

            Assert.Contains(result.Errors, e => e.PropertyName == nameof(RegisterRequest.FirstName));
            Assert.Contains(result.Errors, e => e.PropertyName == nameof(RegisterRequest.LastName));
        }
    }
}
