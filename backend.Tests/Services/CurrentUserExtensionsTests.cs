using System.Security.Claims;
using backend.Domain.Users;
using backend.Services;

namespace backend.Tests.Services
{
    public class CurrentUserExtensionsTests
    {
        private static ClaimsPrincipal SignedInAs(int userId, UserRole role)
        {
            var claims = new[]
            {
                new Claim(TokenService.UserIdClaim, userId.ToString()),
                new Claim(ClaimTypes.Role, role.ToString()),
            };

            return new ClaimsPrincipal(new ClaimsIdentity(claims, authenticationType: "Test"));
        }

        [Fact]
        public void CanAccessDataOf_LetsUsersSeeTheirOwnData()
        {
            var user = SignedInAs(userId: 7, UserRole.User);

            Assert.True(user.CanAccessDataOf(7));
        }

        [Fact]
        public void CanAccessDataOf_StopsUsersFromSeeingOtherUsersData()
        {
            var user = SignedInAs(userId: 7, UserRole.User);

            Assert.False(user.CanAccessDataOf(8));
        }

        [Fact]
        public void CanAccessDataOf_LetsAdminsSeeEveryonesData()
        {
            var admin = SignedInAs(userId: 1, UserRole.Admin);

            Assert.True(admin.CanAccessDataOf(8));
        }

        [Fact]
        public void CanAccessDataOf_StopsAnonymousUsers()
        {
            var anonymous = new ClaimsPrincipal(new ClaimsIdentity());

            Assert.False(anonymous.CanAccessDataOf(8));
        }
    }
}
