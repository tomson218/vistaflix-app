using backend.Domain;
using backend.Domain.Users;
using backend.Tests.TestSupport;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace backend.Tests.Domain
{
    public class DevelopmentDataSeederTests
    {
        private static readonly DateTime UtcNow = new(2026, 12, 6, 10, 0, 0, DateTimeKind.Utc);
        private readonly PasswordHasher<User> passwordHasher = new();

        [Fact]
        public async Task SeedAsync_CreatesAnAdminWhoCanLogIn()
        {
            await using var db = TestDatabase.Create();

            await DevelopmentDataSeeder.SeedAsync(db, passwordHasher, UtcNow);

            var admin = await db.Users.SingleAsync(user => user.Email == DevelopmentDataSeeder.AdminEmail);
            var result = passwordHasher.VerifyHashedPassword(admin, admin.PasswordHash, DevelopmentDataSeeder.AdminPassword);
            var expected = PasswordVerificationResult.Success;
            Assert.Equal(expected, result);
            Assert.Equal(UserRole.Admin, admin.Role);
        }

        [Fact]
        public async Task SeedAsync_AddsTheAdminOnlyOnce()
        {
            await using var db = TestDatabase.Create();

            await DevelopmentDataSeeder.SeedAsync(db, passwordHasher, UtcNow);
            await DevelopmentDataSeeder.SeedAsync(db, passwordHasher, UtcNow);

            var result = await db.Users.CountAsync(user => user.Email == DevelopmentDataSeeder.AdminEmail);
            var expected = 1;
            Assert.Equal(expected, result);
        }
    }
}
