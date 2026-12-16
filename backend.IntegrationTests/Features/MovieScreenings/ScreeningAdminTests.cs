using System.Net;
using System.Net.Http.Json;
using backend.Domain.Users;
using backend.Features.MovieScreenings.CreateMovieScreening;
using backend.Features.MovieScreenings.GetAllMovieScreenings;
using backend.Features.MovieScreenings.GetMovieScreening;
using backend.Features.MovieScreenings.UpdateMovieScreening;
using backend.IntegrationTests.TestSupport;

namespace backend.IntegrationTests.Features.MovieScreenings
{
    [Collection(ApiCollection.Name)]
    public class ScreeningAdminTests(ApiFactory api) : IntegrationTest(api)
    {
        private const int UnknownId = 999;

        private static readonly DateTime StartsAt = new(2027, 3, 14, 18, 30, 0, DateTimeKind.Utc);

        private static CreateMovieScreeningRequest NewScreening(int movieId) =>
            new(movieId, "  Premiere  ", "With the director.", "Hall 2", StartsAt, 3200);

        private static UpdateMovieScreeningRequest ChangedScreening(int id, int movieId) =>
            new(id, movieId, "Late show", "Original version.", "  Hall 3  ", StartsAt.AddHours(3), 2800);

        private async Task<HttpClient> CreateClientAsync(UserRole role = UserRole.Admin)
        {
            var user = TestData.User("someone@example.com", role);
            await Api.SeedAsync(user);

            return await Api.CreateClientForAsync(user);
        }

        [Fact]
        public async Task CreateScreening_SavesItTrimmed()
        {
            var movie = TestData.Movie();
            await Api.SeedAsync(movie);
            var client = await CreateClientAsync();
            var response = await client.PostAsJsonAsync(Routes.Screenings, NewScreening(movie.Id), ApiFactory.Json);
            var created = await response.Content.ReadFromJsonAsync<CreateMovieScreeningResponse>(ApiFactory.Json);

            var result = await client.GetFromJsonAsync<GetMovieScreeningResponse>(Routes.Screening(created!.Id), ApiFactory.Json);

            var expected = new GetMovieScreeningResponse(created.Id, movie.Id, "Premiere", "With the director.", "Hall 2", StartsAt, 3200);
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task CreateScreening_ForAnUnknownMovie_IsRefused()
        {
            var client = await CreateClientAsync();

            var result = await client.PostAsJsonAsync(Routes.Screenings, NewScreening(UnknownId), ApiFactory.Json);

            var expected = HttpStatusCode.BadRequest;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task CreateScreening_IsForbiddenForCustomers()
        {
            var movie = TestData.Movie();
            await Api.SeedAsync(movie);
            var client = await CreateClientAsync(UserRole.User);

            var result = await client.PostAsJsonAsync(Routes.Screenings, NewScreening(movie.Id), ApiFactory.Json);

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task UpdateScreening_SavesTheChanges()
        {
            var screening = TestData.Screening(TestData.Movie());
            await Api.SeedAsync(screening);
            var client = await CreateClientAsync();
            await client.PutAsJsonAsync(Routes.Screening(screening.Id), ChangedScreening(screening.Id, screening.MovieId), ApiFactory.Json);

            var result = await client.GetFromJsonAsync<GetMovieScreeningResponse>(Routes.Screening(screening.Id), ApiFactory.Json);

            var expected = new GetMovieScreeningResponse(screening.Id, screening.MovieId, "Late show", "Original version.", "Hall 3",
                StartsAt.AddHours(3), 2800);
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task UpdateScreening_ForAnUnknownScreening_IsNotFound()
        {
            var movie = TestData.Movie();
            await Api.SeedAsync(movie);
            var client = await CreateClientAsync();

            var result = await client.PutAsJsonAsync(Routes.Screening(UnknownId), ChangedScreening(UnknownId, movie.Id), ApiFactory.Json);

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task UpdateScreening_ToAnUnknownMovie_IsRefused()
        {
            var screening = TestData.Screening(TestData.Movie());
            await Api.SeedAsync(screening);
            var client = await CreateClientAsync();

            var result = await client.PutAsJsonAsync(Routes.Screening(screening.Id), ChangedScreening(screening.Id, UnknownId), ApiFactory.Json);

            var expected = HttpStatusCode.BadRequest;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GetScreening_ForAnUnknownScreening_IsNotFound()
        {
            var client = await CreateClientAsync(UserRole.User);

            var result = await client.GetAsync(Routes.Screening(UnknownId));

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task GetAllScreenings_ListsOnlyTheChosenDays()
        {
            var movie = TestData.Movie();
            var tooEarly = TestData.Screening(movie);
            tooEarly.ScreeningDateTime = StartsAt.AddDays(-1);
            var inRange = TestData.Screening(movie);
            inRange.ScreeningDateTime = StartsAt;
            var tooLate = TestData.Screening(movie);
            tooLate.ScreeningDateTime = StartsAt.AddDays(1);
            await Api.SeedAsync(tooEarly, inRange, tooLate);
            var client = await CreateClientAsync(UserRole.User);
            var query = $"?from={StartsAt.Date:yyyy-MM-ddTHH:mm:ssZ}&to={StartsAt.Date.AddDays(1):yyyy-MM-ddTHH:mm:ssZ}";

            var result = await client.GetFromJsonAsync<GetAllMovieScreeningsResponse>($"{Routes.Screenings}{query}", ApiFactory.Json);

            List<int> expected = [inRange.Id];
            Assert.Equal(expected, result!.Items.Select(screening => screening.Id));
        }

        [Fact]
        public async Task GetAllScreenings_RefusesARangeThatEndsBeforeItStarts()
        {
            var client = await CreateClientAsync(UserRole.User);
            var query = $"?from={StartsAt:yyyy-MM-ddTHH:mm:ssZ}&to={StartsAt.AddDays(-1):yyyy-MM-ddTHH:mm:ssZ}";

            var result = await client.GetAsync($"{Routes.Screenings}{query}");

            var expected = HttpStatusCode.BadRequest;
            Assert.Equal(expected, result.StatusCode);
        }
    }
}
