using backend.Domain;
using backend.Domain.Users;
using backend.Services;
using backend.Tests.TestSupport;
using FastEndpoints;

namespace backend.Tests.Services
{
    public class TokenServiceTests : IDisposable
    {
        private readonly VistaFlixContext db = TestDatabase.Create();
        private readonly TokenService service;

        public TokenServiceTests()
        {
            // JwtBearer.CreateToken reads FastEndpoints' service resolver, which only exists inside the app.
            Factory.RegisterTestServices(services => { });
            service = new TokenService(db, TestConfiguration.Create());
        }

        public void Dispose() => db.Dispose();

        private async Task<User> AddUserAsync(UserRole role)
        {
            var user = new User { Email = "jan@example.com", Role = role };
            db.Users.Add(user);
            await db.SaveChangesAsync();
            return user;
        }

        [Fact]
        public void Issue_GivesTheRefreshTokenALongerLifeThanTheAccessToken()
        {
            var tokens = service.Issue(userId: 1, UserRole.User);

            Assert.NotEqual(tokens.AccessToken, tokens.RefreshToken);
            Assert.True(tokens.RefreshExpiresAt > tokens.AccessExpiresAt);
            Assert.True(tokens.AccessExpiresAt > DateTime.UtcNow);
        }

        [Fact]
        public async Task RefreshAsync_IssuesNewTokensForAValidRefreshToken()
        {
            var user = await AddUserAsync(UserRole.User);
            var tokens = service.Issue(user.Id, user.Role);

            var refreshed = await service.RefreshAsync(tokens.RefreshToken, CancellationToken.None);

            Assert.NotNull(refreshed);
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("not-a-jwt")]
        public async Task RefreshAsync_RejectsMissingOrMalformedTokens(string? refreshToken)
        {
            Assert.Null(await service.RefreshAsync(refreshToken, CancellationToken.None));
        }

        [Fact]
        public async Task RefreshAsync_RejectsAnAccessToken()
        {
            // The access token is signed with a different key, so it can't be used to refresh.
            var user = await AddUserAsync(UserRole.User);
            var tokens = service.Issue(user.Id, user.Role);

            Assert.Null(await service.RefreshAsync(tokens.AccessToken, CancellationToken.None));
        }

        [Fact]
        public async Task RefreshAsync_RejectsTokensOfDeletedUsers()
        {
            var tokens = service.Issue(userId: 999, UserRole.User);

            Assert.Null(await service.RefreshAsync(tokens.RefreshToken, CancellationToken.None));
        }
    }
}
