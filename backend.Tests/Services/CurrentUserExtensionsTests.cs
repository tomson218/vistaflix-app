using System.Security.Claims;
using backend.Domain.Users;
using backend.Services;

namespace backend.Tests.Services
{
    public class CurrentUserExtensionsTests
    {
        // Any name works; a ClaimsIdentity only counts as signed in when it has one.
        private const string AuthenticationType = "Test";

        private static ClaimsPrincipal SignedInAs(int userId, UserRole role)
        {
            var claims = new[]
            {
                new Claim(TokenService.UserIdClaim, userId.ToString()),
                new Claim(ClaimTypes.Role, role.ToString()),
            };

            return new ClaimsPrincipal(new ClaimsIdentity(claims, authenticationType: AuthenticationType));
        }

        [Fact]
        public void CanAccessDataOf_LetsUsersSeeTheirOwnData()
        {
            var user = SignedInAs(userId: 7, UserRole.User);

            var result = user.CanAccessDataOf(7);

            Assert.True(result);
        }

        [Fact]
        public void CanAccessDataOf_StopsUsersFromSeeingOtherUsersData()
        {
            var user = SignedInAs(userId: 7, UserRole.User);

            var result = user.CanAccessDataOf(8);

            Assert.False(result);
        }

        [Fact]
        public void CanAccessDataOf_LetsAdminsSeeEveryonesData()
        {
            var admin = SignedInAs(userId: 1, UserRole.Admin);

            var result = admin.CanAccessDataOf(8);

            Assert.True(result);
        }

        [Fact]
        public void CanAccessDataOf_StopsAnonymousUsers()
        {
            var anonymous = new ClaimsPrincipal(new ClaimsIdentity());

            var result = anonymous.CanAccessDataOf(8);

            Assert.False(result);
        }
    }
}
