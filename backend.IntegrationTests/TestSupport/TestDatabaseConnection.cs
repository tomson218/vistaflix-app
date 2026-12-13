using backend.Services;
using Npgsql;

namespace backend.IntegrationTests.TestSupport
{
    /// <summary>
    /// Finds the connection string of the test database, a second PostgreSQL database next to the development one.
    /// The tests drop and recreate it, so it must never be the development or production database.
    /// </summary>
    public static class TestDatabaseConnection
    {
        /// <summary>Set in CI; locally the development connection is reused with <see cref="DatabaseName"/>.</summary>
        public const string EnvironmentVariable = "ConnectionStrings__IntegrationTests";

        public const string DatabaseName = "vistaflix_test";

        private const string TestDatabaseSuffix = "_test";
        private const string DevelopmentConnectionKey = "ConnectionStrings__DefaultConnection";

        public static string Resolve()
        {
            var connectionString = Environment.GetEnvironmentVariable(EnvironmentVariable) ?? FromDevelopmentConnection();
            var builder = new NpgsqlConnectionStringBuilder(connectionString);

            if (!IsTestDatabase(builder.Database))
                throw new InvalidOperationException(
                    $"The integration tests drop their database, so its name must end with '{TestDatabaseSuffix}'.");

            return builder.ConnectionString;
        }

        // The developer's own server and login (backend/.env.local) with the test database instead of the
        // development one, so the tests need no extra setup and never touch the development data.
        private static string FromDevelopmentConnection()
        {
            var envFile = Path.Combine(FindRepositoryRoot(), "backend", ".env.local");
            var developmentConnection = ReadValue(envFile, DevelopmentConnectionKey);

            if (developmentConnection.IsBlank())
                throw new InvalidOperationException(
                    $"Set {EnvironmentVariable}, or {DevelopmentConnectionKey} in backend/.env.local, to run the integration tests.");

            var builder = new NpgsqlConnectionStringBuilder(developmentConnection) { Database = DatabaseName };

            return builder.ConnectionString;
        }

        // Reads one value without loading the file into the environment: the Stripe keys in it must not reach the tests.
        private static string? ReadValue(string envFile, string key)
        {
            if (!File.Exists(envFile))
                return null;

            return DotNetEnv.Env.NoEnvVars().Load(envFile)
                .LastOrDefault(pair => pair.Key == key)
                .Value;
        }

        private static string FindRepositoryRoot()
        {
            for (var directory = new DirectoryInfo(AppContext.BaseDirectory); directory.IsPresent(); directory = directory.Parent)
            {
                if (IsRepositoryRoot(directory))
                    return directory.FullName;
            }

            throw new InvalidOperationException("The integration tests must run from inside the repository.");
        }

        private static bool IsRepositoryRoot(DirectoryInfo directory) =>
            File.Exists(Path.Combine(directory.FullName, "backend", "backend.csproj"));

        private static bool IsTestDatabase(string? databaseName) =>
            databaseName?.EndsWith(TestDatabaseSuffix, StringComparison.Ordinal) == true;
    }
}
