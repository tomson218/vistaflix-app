using System.Net;
using System.Net.Http.Json;
using backend.Domain.Orders;
using backend.Features.Orders.CreateCheckout;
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
    }
}
