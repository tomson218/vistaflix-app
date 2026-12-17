using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using backend.Domain;
using backend.Domain.Users;
using backend.Features.Auth.Csrf;
using backend.Features.Auth.Login;
using backend.Services;
using backend.Services.Email;
using backend.Services.Payments;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace backend.IntegrationTests.TestSupport
{
    /// <summary>
    /// Runs the whole API in memory against the PostgreSQL test database. One instance is shared by every test
    /// (see <see cref="ApiCollection"/>); the database is built from the migrations once and emptied before each test.
    /// </summary>
    public class ApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
    {
        public const string TestEnvironment = "Testing";

        private const string TokenSigningKey = "integration-access-token-signing-key-0123456789";
        private const string RefreshTokenSigningKey = "integration-refresh-token-signing-key-0123456789";
        private const string CsrfSigningKey = "integration-csrf-signing-key-0123456789abcdef";

        // Outside Development the auth cookies are Secure, so the client must talk HTTPS to get them back.
        public static readonly Uri BaseAddress = new("https://localhost");

        /// <summary>The API's JSON: camelCase names and enums by name (e.g. "COMEDY").</summary>
        public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
        {
            Converters = { new JsonStringEnumConverter(allowIntegerValues: false) },
        };

        private readonly string connectionString = TestDatabaseConnection.Resolve();
        private WebApplicationFactory<Program>? withStripe;

        /// <summary>Every e-mail the API sends; emptied before each test.</summary>
        public FakeMailbox Mailbox { get; } = new();

        /// <summary>The Stripe that <see cref="WithStripe"/> talks to; emptied before each test.</summary>
        public FakeStripe Stripe { get; } = new();

        /// <summary>
        /// The same API and database with online payment on, talking to <see cref="Stripe"/> instead of the real Stripe.
        /// </summary>
        public WebApplicationFactory<Program> WithStripe => withStripe ??= WithWebHostBuilder(builder =>
        {
            builder.ConfigureAppConfiguration((context, configuration) => configuration.AddInMemoryCollection(
                new Dictionary<string, string?>
                {
                    ["Stripe:SecretKey"] = FakeStripe.SecretKey,
                    ["Stripe:WebhookSecret"] = FakeStripe.WebhookSecret,
                }));

            builder.ConfigureTestServices(services => services
                .AddHttpClient(OrderPaymentService.StripeHttpClientName)
                .ConfigurePrimaryHttpMessageHandler(() => new FakeStripeHandler(Stripe)));
        });

        public ApiFactory()
        {
            // Program checks the signing keys while it builds the app, before the settings in ConfigureWebHost apply.
            Environment.SetEnvironmentVariable(nameof(SigningKey.TokenSigningKey), TokenSigningKey);
            Environment.SetEnvironmentVariable(nameof(SigningKey.RefreshTokenSigningKey), RefreshTokenSigningKey);
            Environment.SetEnvironmentVariable(nameof(SigningKey.CsrfSigningKey), CsrfSigningKey);
        }

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            // Not Development, so the demo data isn't seeded.
            builder.UseEnvironment(TestEnvironment);

            builder.ConfigureAppConfiguration((context, configuration) => configuration.AddInMemoryCollection(
                new Dictionary<string, string?>
                {
                    ["ConnectionStrings:DefaultConnection"] = connectionString,
                    // Online payment stays off: the tests never call Stripe.
                    ["Stripe:SecretKey"] = "",
                    ["Stripe:WebhookSecret"] = "",
                }));

            builder.ConfigureTestServices(services =>
            {
                // The background job that releases expired seat holds would change orders while a test reads them.
                var expiryService = services.Single(service => service.ImplementationType == typeof(PendingOrderExpiryService));
                services.Remove(expiryService);

                // E-mails stay in the test's mailbox instead of going to an SMTP server.
                services.RemoveAll<IEmailSender>();
                services.AddSingleton<IEmailSender>(Mailbox);
            });
        }

        public async Task InitializeAsync()
        {
            await using var db = CreateDbContext();

            // A fresh database on every run, built by the same migrations as production.
            await db.Database.EnsureDeletedAsync();
            await db.Database.MigrateAsync();
        }

        async Task IAsyncLifetime.DisposeAsync()
        {
            if (withStripe.IsPresent())
                await withStripe.DisposeAsync();

            await base.DisposeAsync();
        }

        /// <summary>A context on the test database, for arranging data and checking what the API saved.</summary>
        public VistaFlixContext CreateDbContext()
        {
            var options = new DbContextOptionsBuilder<VistaFlixContext>()
                .UseNpgsql(connectionString)
                .Options;

            return new VistaFlixContext(options);
        }

        /// <summary>Empties every table and restarts the ids, so each test starts from a blank database.</summary>
        public async Task ResetDatabaseAsync()
        {
            await using var db = CreateDbContext();

            var tableNames = db.Model.GetEntityTypes()
                .Select(entity => $"\"{entity.GetTableName()}\"")
                .Distinct();
            var truncateTables = $"TRUNCATE TABLE {string.Join(", ", tableNames)} RESTART IDENTITY CASCADE";

            await db.Database.ExecuteSqlRawAsync(truncateTables);
        }

        /// <summary>Saves the given entities (with everything they reference) in one go.</summary>
        public async Task SeedAsync(params object[] entities)
        {
            await using var db = CreateDbContext();

            db.AddRange(entities);
            await db.SaveChangesAsync();
        }

        /// <summary>
        /// A browser-like client: it keeps cookies and sends the CSRF token with every request.
        /// Pass <see cref="WithStripe"/> as <paramref name="host"/> to pay through the fake Stripe.
        /// </summary>
        public async Task<HttpClient> CreateAnonymousClientAsync(WebApplicationFactory<Program>? host = null)
        {
            var client = (host ?? this).CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = BaseAddress });

            var csrf = await client.GetFromJsonAsync<CsrfTokenResponse>("/api/v1/auth/csrf", Json);
            client.DefaultRequestHeaders.Add(CsrfMiddleware.HeaderName, csrf!.Token);

            return client;
        }

        /// <summary>A client logged in as the given user, who must already be saved with <see cref="TestData.Password"/>.</summary>
        public async Task<HttpClient> CreateClientForAsync(User user, WebApplicationFactory<Program>? host = null)
        {
            var client = await CreateAnonymousClientAsync(host);

            var response = await client.PostAsJsonAsync("/api/v1/auth/login", new LoginRequest(user.Email, TestData.Password), Json);
            response.EnsureSuccessStatusCode();

            return client;
        }
    }
}
