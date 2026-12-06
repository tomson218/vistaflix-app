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

            Assert.True(service.IsAuthentic(token));
        }

        [Fact]
        public void Create_MakesADifferentTokenEachTime()
        {
            Assert.NotEqual(service.Create(), service.Create());
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("no-signature")]
        [InlineData("a.b.c")]
        public void IsAuthentic_RejectsMalformedTokens(string? token)
        {
            Assert.False(service.IsAuthentic(token));
        }

        [Fact]
        public void IsAuthentic_RejectsATamperedValue()
        {
            var signature = service.Create().Split('.')[1];

            Assert.False(service.IsAuthentic($"ABCDEF.{signature}"));
        }

        [Fact]
        public void IsAuthentic_RejectsATokenSignedWithAnotherKey()
        {
            var otherService = new CsrfTokenService(TestConfiguration.Create(csrfSigningKey: "another-csrf-signing-key-0123456789abc"));

            Assert.False(service.IsAuthentic(otherService.Create()));
        }

        [Fact]
        public void Matches_IsTrueWhenTheHeaderEchoesTheCookie()
        {
            var token = service.Create();

            Assert.True(service.Matches(token, token));
        }

        [Fact]
        public void Matches_IsFalseWithoutAHeader()
        {
            Assert.False(service.Matches(service.Create(), null));
        }

        [Fact]
        public void Matches_IsFalseWhenTheHeaderDiffers()
        {
            Assert.False(service.Matches(service.Create(), service.Create()));
        }

        [Fact]
        public void Matches_IsFalseWhenTheCookieIsForged()
        {
            const string forged = "ABCDEF.123456";

            Assert.False(service.Matches(forged, forged));
        }
    }
}
