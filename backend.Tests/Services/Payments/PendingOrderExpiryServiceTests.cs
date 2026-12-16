using backend.Domain;
using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Orders;
using backend.Domain.Tickets;
using backend.Domain.Users;
using backend.Services.Email;
using backend.Services.Payments;
using backend.Services.Tickets;
using backend.Tests.TestSupport;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

namespace backend.Tests.Services.Payments
{
    public class PendingOrderExpiryServiceTests
    {
        private static readonly TimeSpan Patience = TimeSpan.FromSeconds(5);

        // The job opens its own scope per run, so every scope must see the same in-memory database.
        private static ServiceProvider CreateServices(string databaseName) => new ServiceCollection()
            .AddDbContext<VistaFlixContext>(options => options.UseInMemoryDatabase(databaseName))
            .AddScoped<OrderPaymentService>()
            .AddScoped<PurchaseConfirmationSender>()
            .AddScoped<TicketDocumentStore>()
            .AddSingleton<IEmailSender, RecordingEmailSender>()
            .AddSingleton<IHttpClientFactory, UnusedHttpClientFactory>()
            .AddLogging()
            .Configure<PaymentSettings>(_ => { })
            .BuildServiceProvider();

        private readonly ServiceProvider services = CreateServices(Guid.NewGuid().ToString());

        private async Task<int> AddOrderAsync(DateTime expiresAt)
        {
            using var scope = services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<VistaFlixContext>();
            var screening = new MovieScreening { Movie = new Movie { Title = "Northbound" }, TicketPrice = 2500 };
            var order = new Order
            {
                User = new User { Email = "john@example.com" },
                Status = OrderStatus.Pending,
                ExpiresAt = expiresAt,
                Tickets = [new Ticket { MovieScreening = screening, Seating = "A1", Amount = 2500 }],
            };
            db.Orders.Add(order);
            await db.SaveChangesAsync();

            return order.Id;
        }

        private async Task<OrderStatus> StatusAfterTheFirstRunAsync(int orderId, OrderStatus untilStatus)
        {
            var job = new PendingOrderExpiryService(services.GetRequiredService<IServiceScopeFactory>(), NullLogger<PendingOrderExpiryService>.Instance);
            await job.StartAsync(CancellationToken.None);

            var status = await WaitForStatusAsync(orderId, untilStatus);

            await job.StopAsync(CancellationToken.None);
            return status;
        }

        // The first run starts straight away but on its own thread, so poll until it has had its chance.
        private async Task<OrderStatus> WaitForStatusAsync(int orderId, OrderStatus wanted)
        {
            var deadline = DateTime.UtcNow + Patience;
            OrderStatus status;

            do
            {
                await Task.Delay(20);
                using var scope = services.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<VistaFlixContext>();
                status = (await db.Orders.SingleAsync(o => o.Id == orderId)).Status;
            }
            while (status != wanted && DateTime.UtcNow < deadline);

            return status;
        }

        [Fact]
        public async Task ExpiresPendingOrdersWhoseHoldRanOut()
        {
            var orderId = await AddOrderAsync(DateTime.UtcNow.AddMinutes(-1));

            var result = await StatusAfterTheFirstRunAsync(orderId, untilStatus: OrderStatus.Expired);

            var expected = OrderStatus.Expired;
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task KeepsOrdersThatStillHoldTheirSeats()
        {
            var orderId = await AddOrderAsync(DateTime.UtcNow.AddMinutes(10));
            var staleOrderId = await AddOrderAsync(DateTime.UtcNow.AddMinutes(-1));
            // Once the stale order is expired, the run has looked at every order.
            await StatusAfterTheFirstRunAsync(staleOrderId, untilStatus: OrderStatus.Expired);

            var result = await WaitForStatusAsync(orderId, OrderStatus.Pending);

            var expected = OrderStatus.Pending;
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task KeepsRunningWhenARunFails()
        {
            var job = new PendingOrderExpiryService(new FailingScopeFactory(), NullLogger<PendingOrderExpiryService>.Instance);
            await job.StartAsync(CancellationToken.None);
            await Task.Delay(50);

            var result = job.ExecuteTask!.IsCompleted;
            await job.StopAsync(CancellationToken.None);

            Assert.False(result);
        }

        private class FailingScopeFactory : IServiceScopeFactory
        {
            public IServiceScope CreateScope() => throw new InvalidOperationException("The database is unreachable.");
        }
    }
}
