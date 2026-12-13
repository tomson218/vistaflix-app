using System.Net;
using System.Net.Http.Json;
using backend.Domain.Orders;
using backend.Domain.Users;
using backend.Features.MovieScreenings.GetMovieScreeningSeats;
using backend.IntegrationTests.TestSupport;

namespace backend.IntegrationTests.Features.MovieScreenings
{
    [Collection(ApiCollection.Name)]
    public class MovieScreeningTests(ApiFactory api) : IntegrationTest(api)
    {
        [Fact]
        public async Task GetSeats_ListsSoldAndHeldSeatsButNotExpiredHolds()
        {
            var customer = TestData.User("john@example.com");
            var screening = TestData.Screening(TestData.Movie());
            var now = DateTime.UtcNow;
            await Api.SeedAsync(
                TestData.PaidOrder(customer, screening, "A1"),
                TestData.Order(customer, screening, OrderStatus.Pending, expiresAt: now.AddMinutes(10), "B2"),
                TestData.Order(customer, screening, OrderStatus.Pending, expiresAt: now.AddMinutes(-1), "C3"));
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetFromJsonAsync<GetMovieScreeningSeatsResponse>(Routes.ScreeningSeats(screening.Id), ApiFactory.Json);

            List<string> expected = ["A1", "B2"];
            Assert.Equal(expected, result!.TakenSeats);
        }

        [Fact]
        public async Task DeleteScreening_IsRefusedWhileItHasTickets()
        {
            var admin = TestData.User("admin@example.com", UserRole.Admin);
            var screening = TestData.Screening(TestData.Movie());
            await Api.SeedAsync(admin, TestData.PaidOrder(TestData.User("john@example.com"), screening, "D6"));
            var client = await Api.CreateClientForAsync(admin);

            var result = await client.DeleteAsync(Routes.Screening(screening.Id));

            var expected = HttpStatusCode.Conflict;
            Assert.Equal(expected, result.StatusCode);
        }
    }
}
