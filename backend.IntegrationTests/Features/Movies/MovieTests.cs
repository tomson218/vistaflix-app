using System.Net;
using System.Net.Http.Json;
using backend.Domain.Movies;
using backend.Domain.Users;
using backend.Features.Movies.GetAllMovies;
using backend.Features.Movies.GetMovie;
using backend.Features.Movies.UpdateMovie;
using backend.IntegrationTests.TestSupport;

namespace backend.IntegrationTests.Features.Movies
{
    [Collection(ApiCollection.Name)]
    public class MovieTests(ApiFactory api) : IntegrationTest(api)
    {
        private static UpdateMovieRequest ChangedMovie(int id) =>
            new(id, "  Southbound  ", "Southbound", "pl", "A courier heads home.", [Genre.DRAMA],
                TestData.ReleaseDate, "/poster.jpg", "/backdrop.jpg", Adult: true);

        private async Task<HttpClient> CreateClientAsync(UserRole role = UserRole.User)
        {
            var user = TestData.User("someone@example.com", role);
            await Api.SeedAsync(user);

            return await Api.CreateClientForAsync(user);
        }

        [Fact]
        public async Task GetAllMovies_ListsMoviesByTitle()
        {
            await Api.SeedAsync(TestData.Movie("Zebra Crossing"), TestData.Movie("Aurora"));
            var client = await CreateClientAsync();

            var result = await client.GetFromJsonAsync<GetAllMoviesResponse>(Routes.Movies, ApiFactory.Json);

            List<string> expected = ["Aurora", "Zebra Crossing"];
            Assert.Equal(expected, result!.Items.Select(movie => movie.Title));
        }

        [Fact]
        public async Task GetMovie_ForAnUnknownMovie_IsNotFound()
        {
            var client = await CreateClientAsync();

            var result = await client.GetAsync(Routes.Movie(999));

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task UpdateMovie_SavesTheTrimmedDetails()
        {
            var movie = TestData.Movie();
            await Api.SeedAsync(movie);
            var client = await CreateClientAsync(UserRole.Admin);
            await client.PutAsJsonAsync(Routes.Movie(movie.Id), ChangedMovie(movie.Id), ApiFactory.Json);

            var result = await client.GetFromJsonAsync<GetMovieResponse>(Routes.Movie(movie.Id), ApiFactory.Json);

            var expected = new { Title = "Southbound", OriginalLanguage = "pl", Adult = true };
            Assert.Equal(expected, new { result!.Title, result.OriginalLanguage, result.Adult });
        }

        [Fact]
        public async Task UpdateMovie_ForAnUnknownMovie_IsNotFound()
        {
            var client = await CreateClientAsync(UserRole.Admin);

            var result = await client.PutAsJsonAsync(Routes.Movie(999), ChangedMovie(999), ApiFactory.Json);

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task UpdateMovie_IsForbiddenForCustomers()
        {
            var movie = TestData.Movie();
            await Api.SeedAsync(movie);
            var client = await CreateClientAsync();

            var result = await client.PutAsJsonAsync(Routes.Movie(movie.Id), ChangedMovie(movie.Id), ApiFactory.Json);

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }
    }
}
