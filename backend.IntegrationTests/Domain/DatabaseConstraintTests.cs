using backend.IntegrationTests.TestSupport;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace backend.IntegrationTests.Domain
{
    /// <summary>
    /// Rules the database itself enforces, created by the migrations. The in-memory database of the unit tests
    /// ignores them, so only a real PostgreSQL database can show they hold.
    /// </summary>
    [Collection(ApiCollection.Name)]
    public class DatabaseConstraintTests(ApiFactory api) : IntegrationTest(api)
    {
        // Two customers paying for the same seat at the same moment: the unique seat index lets only one order through.
        [Fact]
        public async Task Tickets_CannotShareASeatInOneScreening()
        {
            await using var db = Api.CreateDbContext();
            var screening = TestData.Screening(TestData.Movie());
            db.Add(TestData.PaidOrder(TestData.User("john@example.com"), screening, "D6"));
            await db.SaveChangesAsync();
            db.Add(TestData.PaidOrder(TestData.User("jane@example.com"), screening, "D6"));

            var result = await Assert.ThrowsAsync<DbUpdateException>(() => db.SaveChangesAsync());

            var expected = PostgresErrorCodes.UniqueViolation;
            Assert.Equal(expected, Assert.IsType<PostgresException>(result.InnerException).SqlState);
        }

        [Fact]
        public async Task Tickets_CanShareASeatAcrossScreenings()
        {
            var movie = TestData.Movie();
            var customer = TestData.User("john@example.com");
            await Api.SeedAsync(
                TestData.PaidOrder(customer, TestData.Screening(movie), "D6"),
                TestData.PaidOrder(customer, TestData.Screening(movie), "D6"));

            await using var db = Api.CreateDbContext();
            var result = await db.Tickets.CountAsync();

            var expected = 2;
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task Screenings_CannotHaveANegativeTicketPrice()
        {
            var screening = TestData.Screening(TestData.Movie());
            screening.TicketPrice = -1;

            var result = await Assert.ThrowsAsync<DbUpdateException>(() => Api.SeedAsync(screening));

            var expected = PostgresErrorCodes.CheckViolation;
            Assert.Equal(expected, Assert.IsType<PostgresException>(result.InnerException).SqlState);
        }
    }
}
