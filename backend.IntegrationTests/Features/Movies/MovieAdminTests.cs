using System.Net;
using System.Net.Http.Json;
using backend.Domain.Movies;
using backend.Domain.Users;
using backend.Features.Movies.CreateMovie;
using backend.Features.Movies.GetMovie;
using backend.IntegrationTests.TestSupport;
using Microsoft.EntityFrameworkCore;

namespace backend.IntegrationTests.Features.Movies
{
    [Collection(ApiCollection.Name)]
    public class MovieAdminTests(ApiFactory api) : IntegrationTest(api)
    {
        private static CreateMovieRequest NewMovie() =>
            new("Northbound", "Northbound", "en", "A courier races across a frozen border.", [Genre.DRAMA, Genre.SCI_FI],
                TestData.ReleaseDate, "", "", false);

        private async Task<HttpClient> CreateAdminClientAsync()
        {
            var admin = TestData.User("admin@example.com", UserRole.Admin);
            await Api.SeedAsync(admin);

            return await Api.CreateClientForAsync(admin);
        }

        [Fact]
        public async Task CreateMovie_SavesTheGenres()
        {
            var client = await CreateAdminClientAsync();
            var response = await client.PostAsJsonAsync(Routes.Movies, NewMovie(), ApiFactory.Json);
            var created = await response.Content.ReadFromJsonAsync<CreateMovieResponse>(ApiFactory.Json);

            var result = await client.GetFromJsonAsync<GetMovieResponse>(Routes.Movie(created!.Id), ApiFactory.Json);

            var expected = NewMovie().Genres;
            Assert.Equal(expected, result!.Genres);
        }

        [Fact]
        public async Task CreateMovie_IsForbiddenForCustomers()
        {
            var customer = TestData.User("john@example.com");
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.PostAsJsonAsync(Routes.Movies, NewMovie(), ApiFactory.Json);

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task DeleteMovie_DeletesItsScreeningsToo()
        {
            var screening = TestData.Screening(TestData.Movie());
            await Api.SeedAsync(screening);
            var client = await CreateAdminClientAsync();
            await client.DeleteAsync(Routes.Movie(screening.MovieId));

            await using var db = Api.CreateDbContext();
            var result = await db.MovieScreenings.CountAsync();

            var expected = 0;
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task DeleteMovie_IsRefusedWhileAScreeningHasTickets()
        {
            var screening = TestData.Screening(TestData.Movie());
            await Api.SeedAsync(TestData.PaidOrder(TestData.User("john@example.com"), screening, "D6"));
            var client = await CreateAdminClientAsync();

            var result = await client.DeleteAsync(Routes.Movie(screening.MovieId));

            var expected = HttpStatusCode.Conflict;
            Assert.Equal(expected, result.StatusCode);
        }
    }
}
