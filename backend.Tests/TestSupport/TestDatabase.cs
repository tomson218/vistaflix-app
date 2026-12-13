using backend.Domain;
using Microsoft.EntityFrameworkCore;

namespace backend.Tests.TestSupport
{
    /// <summary>An in-memory VistaFlixContext; each test gets its own database.</summary>
    public static class TestDatabase
    {
        public static VistaFlixContext Create()
        {
            var options = new DbContextOptionsBuilder<VistaFlixContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            return new VistaFlixContext(options);
        }
    }
}
