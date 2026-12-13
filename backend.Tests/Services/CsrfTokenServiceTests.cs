using backend.Services;
using backend.Tests.TestSupport;

namespace backend.Tests.Services
{
    public class CsrfTokenServiceTests
    {
        private readonly CsrfTokenService service = new(TestConfiguration.Create());

        [Fact]
        public void Create_MakesAnAuthenticToken()
        {
            var token = service.Create();

            var result = service.IsAuthentic(token);

            Assert.True(result);
        }

        [Fact]
        public void Create_MakesADifferentTokenEachTime()
        {
            var first = service.Create();

            var result = service.Create();

            Assert.NotEqual(first, result);
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("no-signature")]
        [InlineData("a.b.c")]
        public void IsAuthentic_RejectsMalformedTokens(string? token)
        {
            var result = service.IsAuthentic(token);

            Assert.False(result);
        }

        [Fact]
        public void IsAuthentic_RejectsATamperedValue()
        {
            var signature = service.Create().Split('.')[1];
            var tampered = $"ABCDEF.{signature}";

            var result = service.IsAuthentic(tampered);

            Assert.False(result);
        }

        [Fact]
        public void IsAuthentic_RejectsATokenSignedWithAnotherKey()
        {
            var otherService = new CsrfTokenService(TestConfiguration.Create(csrfSigningKey: "another-csrf-signing-key-0123456789abc"));
            var foreignToken = otherService.Create();

            var result = service.IsAuthentic(foreignToken);

            Assert.False(result);
        }

        [Fact]
        public void Matches_IsTrueWhenTheHeaderEchoesTheCookie()
        {
            var token = service.Create();

            var result = service.Matches(token, token);

            Assert.True(result);
        }

        [Fact]
        public void Matches_IsFalseWithoutAHeader()
        {
            var cookieToken = service.Create();

            var result = service.Matches(cookieToken, headerToken: null);

            Assert.False(result);
        }

        [Fact]
        public void Matches_IsFalseWhenTheHeaderDiffers()
        {
            var cookieToken = service.Create();
            var headerToken = service.Create();

            var result = service.Matches(cookieToken, headerToken);

            Assert.False(result);
        }

        [Fact]
        public void Matches_IsFalseWhenTheCookieIsForged()
        {
            const string forged = "ABCDEF.123456";

            var result = service.Matches(forged, forged);

            Assert.False(result);
        }
    }
}
