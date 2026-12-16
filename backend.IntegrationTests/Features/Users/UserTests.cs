using System.Net;
using System.Net.Http.Json;
using backend.Domain.Users;
using backend.Features.Users.GetAllUsers;
using backend.Features.Users.GetUser;
using backend.IntegrationTests.TestSupport;

namespace backend.IntegrationTests.Features.Users
{
    [Collection(ApiCollection.Name)]
    public class UserTests(ApiFactory api) : IntegrationTest(api)
    {
        private readonly User customer = TestData.User("john@example.com");
        private readonly User admin = TestData.User("admin@example.com", UserRole.Admin);

        [Fact]
        public async Task GetUser_ReturnsTheUsersOwnDetails()
        {
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetFromJsonAsync<GetUserResponse>(Routes.User(customer.Id), ApiFactory.Json);

            var expected = new GetUserResponse(customer.Id, customer.FirstName, customer.LastName, customer.Email, customer.PhoneNumber);
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task GetUser_IsForbiddenForAnotherUser()
        {
            var otherCustomer = TestData.User("jane@example.com");
            await Api.SeedAsync(customer, otherCustomer);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetAsync(Routes.User(otherCustomer.Id));

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GetUser_ForAnUnknownUser_IsNotFoundForAnAdmin()
        {
            await Api.SeedAsync(admin);
            var client = await Api.CreateClientForAsync(admin);

            var result = await client.GetAsync(Routes.User(999));

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GetAllUsers_ListsEveryUserForAnAdmin()
        {
            await Api.SeedAsync(customer, admin);
            var client = await Api.CreateClientForAsync(admin);

            var result = await client.GetFromJsonAsync<GetAllUsersResponse>(Routes.Users, ApiFactory.Json);

            List<string> expected = [customer.Email, admin.Email];
            Assert.Equal(expected, result!.Items.Select(user => user.Email));
        }

        [Fact]
        public async Task GetAllUsers_IsForbiddenForCustomers()
        {
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetAsync(Routes.Users);

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }
    }
}
