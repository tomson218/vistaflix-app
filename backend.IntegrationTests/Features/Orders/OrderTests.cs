using System.Net;
using System.Net.Http.Json;
using backend.Domain.Orders;
using backend.Domain.Users;
using backend.Features.Orders.CreateCheckout;
using backend.Features.Orders.GetAllOrders;
using backend.Features.Orders.GetOrder;
using backend.Features.Orders.GetUserOrders;
using backend.IntegrationTests.TestSupport;

namespace backend.IntegrationTests.Features.Orders
{
    [Collection(ApiCollection.Name)]
    public class OrderTests(ApiFactory api) : IntegrationTest(api)
    {
        [Fact]
        public async Task GetUserOrders_ListsOnlyPaidOrders()
        {
            var customer = TestData.User("john@example.com");
            var screening = TestData.Screening(TestData.Movie());
            var paidOrder = TestData.PaidOrder(customer, screening, "A1");
            var pendingOrder = TestData.Order(customer, screening, OrderStatus.Pending, expiresAt: DateTime.UtcNow.AddMinutes(10), "A2");
            await Api.SeedAsync(paidOrder, pendingOrder);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetFromJsonAsync<GetUserOrdersResponse>(Routes.UserOrders(customer.Id), ApiFactory.Json);

            List<int> expected = [paidOrder.Id];
            Assert.Equal(expected, result!.Items.Select(order => order.Id));
        }

        [Fact]
        public async Task GetUserOrders_IsForbiddenForAnotherUsersOrders()
        {
            var customer = TestData.User("john@example.com");
            var otherCustomer = TestData.User("jane@example.com");
            await Api.SeedAsync(customer, otherCustomer);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetAsync(Routes.UserOrders(otherCustomer.Id));

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task CreateCheckout_WithoutStripeConfigured_IsUnavailable()
        {
            var customer = TestData.User("john@example.com");
            var screening = TestData.Screening(TestData.Movie());
            await Api.SeedAsync(customer, screening);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.PostAsJsonAsync(Routes.Checkout, new CreateCheckoutRequest(screening.Id, ["A1"]), ApiFactory.Json);

            var expected = HttpStatusCode.ServiceUnavailable;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GetOrder_ReturnsTheOwnersOrder()
        {
            var customer = TestData.User("john@example.com");
            var order = TestData.PaidOrder(customer, TestData.Screening(TestData.Movie()), "A1", "A2");
            await Api.SeedAsync(order);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetFromJsonAsync<GetOrderResponse>(Routes.Order(order.Id), ApiFactory.Json);

            var expected = new { order.Id, order.TotalAmount, order.Status };
            Assert.Equal(expected, new { result!.Id, result.TotalAmount, result.Status });
        }

        [Fact]
        public async Task GetOrder_IsForbiddenForAnotherUsersOrder()
        {
            var order = TestData.PaidOrder(TestData.User("john@example.com"), TestData.Screening(TestData.Movie()), "A1");
            var otherCustomer = TestData.User("jane@example.com");
            await Api.SeedAsync(order, otherCustomer);
            var client = await Api.CreateClientForAsync(otherCustomer);

            var result = await client.GetAsync(Routes.Order(order.Id));

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GetOrder_ForAnUnknownOrder_IsNotFound()
        {
            var customer = TestData.User("john@example.com");
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetAsync(Routes.Order(999));

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GetAllOrders_ListsEveryonesOrdersNewestFirstForAnAdmin()
        {
            var screening = TestData.Screening(TestData.Movie());
            var older = TestData.PaidOrder(TestData.User("john@example.com"), screening, "A1");
            older.CreatedAt = DateTime.UtcNow.AddDays(-1);
            var newer = TestData.PaidOrder(TestData.User("jane@example.com"), screening, "A2");
            var admin = TestData.User("admin@example.com", UserRole.Admin);
            await Api.SeedAsync(older, newer, admin);
            var client = await Api.CreateClientForAsync(admin);

            var result = await client.GetFromJsonAsync<GetAllOrdersResponse>(Routes.Orders, ApiFactory.Json);

            List<int> expected = [newer.Id, older.Id];
            Assert.Equal(expected, result!.Items.Select(order => order.Id));
        }

        [Fact]
        public async Task GetAllOrders_IsForbiddenForCustomers()
        {
            var customer = TestData.User("john@example.com");
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetAsync(Routes.Orders);

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }
    }
}
