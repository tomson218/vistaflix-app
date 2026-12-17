using System.Net;
using System.Net.Http.Json;
using backend.Domain.Orders;
using backend.Domain.Users;
using backend.Features.Tickets.GetAllTickets;
using backend.Features.Tickets.GetTicket;
using backend.Features.Tickets.GetUserTickets;
using backend.IntegrationTests.TestSupport;

namespace backend.IntegrationTests.Features.Tickets
{
    [Collection(ApiCollection.Name)]
    public class TicketTests(ApiFactory api) : IntegrationTest(api)
    {
        private readonly User customer = TestData.User("john@example.com");

        /// <summary>A paid order for an upcoming screening (seats D6, D7) and one for a past screening (A1).</summary>
        private async Task<(Order Upcoming, Order Past)> ArrangeOrdersAsync()
        {
            var movie = TestData.Movie();
            var upcomingScreening = TestData.Screening(movie);
            var pastScreening = TestData.Screening(movie);
            pastScreening.ScreeningDateTime = DateTime.UtcNow.AddDays(-1);
            var upcoming = TestData.PaidOrder(customer, upcomingScreening, "D7", "D6");
            var past = TestData.PaidOrder(customer, pastScreening, "A1");
            await Api.SeedAsync(upcoming, past);

            return (upcoming, past);
        }

        private async Task<List<string>> GetSeatsAsync(HttpClient client, string query)
        {
            var page = await client.GetFromJsonAsync<GetUserTicketsResponse>($"{Routes.UserTickets(customer.Id)}{query}", ApiFactory.Json);

            return page!.Items.Select(ticket => ticket.Seating).ToList();
        }

        [Fact]
        public async Task GetUserTickets_ListsUpcomingTicketsInSeatOrder()
        {
            await ArrangeOrdersAsync();
            var client = await Api.CreateClientForAsync(customer);

            var result = await GetSeatsAsync(client, $"?period={TicketPeriod.Upcoming}");

            List<string> expected = ["D6", "D7"];
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task GetUserTickets_ListsPastTickets()
        {
            await ArrangeOrdersAsync();
            var client = await Api.CreateClientForAsync(customer);

            var result = await GetSeatsAsync(client, $"?period={TicketPeriod.Past}");

            List<string> expected = ["A1"];
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task GetUserTickets_WithoutAPeriod_ListsEveryTicketSoonestFirst()
        {
            await ArrangeOrdersAsync();
            var client = await Api.CreateClientForAsync(customer);

            var result = await GetSeatsAsync(client, "");

            List<string> expected = ["A1", "D6", "D7"];
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task GetUserTickets_CanListTheTicketsOfOneOrder()
        {
            var (_, past) = await ArrangeOrdersAsync();
            var client = await Api.CreateClientForAsync(customer);

            var result = await GetSeatsAsync(client, $"?orderId={past.Id}");

            List<string> expected = ["A1"];
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task GetUserTickets_LeavesOutUnpaidOrders()
        {
            var screening = TestData.Screening(TestData.Movie());
            await Api.SeedAsync(TestData.Order(customer, screening, OrderStatus.Pending, DateTime.UtcNow.AddMinutes(10), "B2"));
            var client = await Api.CreateClientForAsync(customer);

            var result = await GetSeatsAsync(client, "");

            Assert.Empty(result);
        }

        [Fact]
        public async Task GetUserTickets_IsForbiddenForAnotherUsersTickets()
        {
            var otherCustomer = TestData.User("jane@example.com");
            await Api.SeedAsync(customer, otherCustomer);
            var client = await Api.CreateClientForAsync(otherCustomer);

            var result = await client.GetAsync(Routes.UserTickets(customer.Id));

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GetTicket_ReturnsTheOwnersTicket()
        {
            var (upcoming, _) = await ArrangeOrdersAsync();
            var ticket = upcoming.Tickets[0];
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetFromJsonAsync<GetTicketResponse>(Routes.Ticket(ticket.Id), ApiFactory.Json);

            var expected = new GetTicketResponse(ticket.Id, upcoming.Id, ticket.MovieScreeningId, ticket.Seating);
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task GetTicket_IsForbiddenForAnotherUsersTicket()
        {
            var (upcoming, _) = await ArrangeOrdersAsync();
            var otherCustomer = TestData.User("jane@example.com");
            await Api.SeedAsync(otherCustomer);
            var client = await Api.CreateClientForAsync(otherCustomer);

            var result = await client.GetAsync(Routes.Ticket(upcoming.Tickets[0].Id));

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GetTicket_ForAnUnknownTicket_IsNotFound()
        {
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetAsync(Routes.Ticket(999));

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GetAllTickets_ListsEveryonesTicketsForAnAdmin()
        {
            await ArrangeOrdersAsync();
            var admin = TestData.User("admin@example.com", UserRole.Admin);
            await Api.SeedAsync(admin);
            var client = await Api.CreateClientForAsync(admin);

            var result = await client.GetFromJsonAsync<GetAllTicketsResponse>(Routes.Tickets, ApiFactory.Json);

            var expected = 3;
            Assert.Equal(expected, result!.PageInfo.TotalCount);
        }

        [Fact]
        public async Task GetAllTickets_IsForbiddenForCustomers()
        {
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetAsync(Routes.Tickets);

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }
    }
}
