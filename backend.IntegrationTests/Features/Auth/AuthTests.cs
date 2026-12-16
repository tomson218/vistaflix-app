using System.Net;
using System.Net.Http.Json;
using backend.Features.Auth;
using backend.Features.Auth.Google;
using backend.Features.Auth.Login;
using backend.Features.Auth.Register;
using backend.IntegrationTests.TestSupport;

namespace backend.IntegrationTests.Features.Auth
{
    [Collection(ApiCollection.Name)]
    public class AuthTests(ApiFactory api) : IntegrationTest(api)
    {
        private const string Email = "john@example.com";

        private static RegisterRequest NewAccount(string email) =>
            new("John", "Smith", email, TestData.Password, "+44 7700 900123");

        [Fact]
        public async Task Register_LogsTheNewUserIn()
        {
            var client = await Api.CreateAnonymousClientAsync();
            await client.PostAsJsonAsync(Routes.Register, NewAccount(Email), ApiFactory.Json);

            var result = await client.GetFromJsonAsync<AuthUserResponse>(Routes.Me, ApiFactory.Json);

            var expected = Email;
            Assert.Equal(expected, result!.Email);
        }

        [Fact]
        public async Task Register_RefusesAnEmailTakenInOtherLetterCase()
        {
            await Api.SeedAsync(TestData.User(Email));
            var client = await Api.CreateAnonymousClientAsync();

            var result = await client.PostAsJsonAsync(Routes.Register, NewAccount(Email.ToUpperInvariant()), ApiFactory.Json);

            var expected = HttpStatusCode.Conflict;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task Login_RejectsAWrongPassword()
        {
            await Api.SeedAsync(TestData.User(Email));
            var client = await Api.CreateAnonymousClientAsync();

            var result = await client.PostAsJsonAsync(Routes.Login, new LoginRequest(Email, "Wrong123!"), ApiFactory.Json);

            var expected = HttpStatusCode.Unauthorized;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task Logout_EndsTheSession()
        {
            var user = TestData.User(Email);
            await Api.SeedAsync(user);
            var client = await Api.CreateClientForAsync(user);
            await client.PostAsync(Routes.Logout, content: null);

            var result = await client.GetAsync(Routes.Me);

            var expected = HttpStatusCode.Unauthorized;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task Login_WithoutACsrfToken_IsForbidden()
        {
            await Api.SeedAsync(TestData.User(Email));
            var client = Api.CreateClient(new() { BaseAddress = ApiFactory.BaseAddress });

            var result = await client.PostAsJsonAsync(Routes.Login, new LoginRequest(Email, TestData.Password), ApiFactory.Json);

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task Refresh_RenewsTheSession()
        {
            var user = TestData.User(Email);
            await Api.SeedAsync(user);
            var client = await Api.CreateClientForAsync(user);

            var result = await client.PostAsync(Routes.Refresh, content: null);

            var expected = HttpStatusCode.NoContent;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task Refresh_WithoutARefreshToken_IsUnauthorized()
        {
            var client = await Api.CreateAnonymousClientAsync();

            var result = await client.PostAsync(Routes.Refresh, content: null);

            var expected = HttpStatusCode.Unauthorized;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GoogleLogin_WithoutAGoogleClientId_IsUnavailable()
        {
            var client = await Api.CreateAnonymousClientAsync();

            var result = await client.PostAsJsonAsync(Routes.Google, new GoogleLoginRequest("not-a-google-token"), ApiFactory.Json);

            var expected = HttpStatusCode.ServiceUnavailable;
            Assert.Equal(expected, result.StatusCode);
        }
    }
}
