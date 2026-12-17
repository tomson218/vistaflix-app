using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace backend.Domain
{
    /// <summary>
    /// How the EF Core tools (migrations, database update, the migration bundle in Docker) create the context.
    /// Without it they start the whole API through Program.cs, which needs the signing keys and every other setting:
    /// one missing or short key then fails the migrations with a misleading "Unable to create a DbContext".
    /// </summary>
    public class VistaFlixContextFactory : IDesignTimeDbContextFactory<VistaFlixContext>
    {
        public const string ConnectionStringName = "DefaultConnection";

        // Adding a migration never connects, so it works without a configured database. The migration bundle
        // replaces this with its --connection argument.
        private const string OfflineConnectionString = "Host=localhost;Database=vistaflix";

        public VistaFlixContext CreateDbContext(string[] args)
        {
            // The same places Program.cs reads: backend/.env.local for local runs, environment variables in Docker.
            DotNetEnv.Env.Load(".env.local");
            var configuration = new ConfigurationBuilder()
                .AddEnvironmentVariables()
                .Build();
            var connectionString = configuration.GetConnectionString(ConnectionStringName) ?? OfflineConnectionString;

            var options = new DbContextOptionsBuilder<VistaFlixContext>()
                .UseNpgsql(connectionString)
                .Options;

            return new VistaFlixContext(options);
        }
    }
}
