using backend.Domain;
using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Orders;
using backend.Domain.Tickets;
using backend.Domain.Users;
using backend.Services.Payments;
using backend.Tests.TestSupport;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Order = backend.Domain.Orders.Order;

namespace backend.Tests.Services.Payments
{
    // Stripe isn't configured here, so these tests cover the paths that don't call Stripe.
    public class OrderPaymentServiceTests : IDisposable
    {
        private readonly VistaFlixContext db = TestDatabase.Create();
        private readonly OrderPaymentService service;
        private readonly User user = new() { Email = "jan@example.com" };
        private readonly MovieScreening screening;
        private readonly MovieScreening otherScreening;

        public OrderPaymentServiceTests()
        {
            service = new OrderPaymentService(db, Options.Create(new PaymentSettings()), NullLogger<OrderPaymentService>.Instance);

            var movie = new Movie { Title = "Paper Moon Robots" };
            screening = new MovieScreening { Movie = movie, TicketPrice = 2500 };
            otherScreening = new MovieScreening { Movie = movie, TicketPrice = 2500 };
            db.AddRange(user, screening, otherScreening);
            db.SaveChanges();
        }

        public void Dispose() => db.Dispose();

        private Order AddOrder(OrderStatus status, DateTime expiresAt, MovieScreening forScreening, params string[] seats)
        {
            var order = new Order
            {
                User = user,
                Status = status,
                CreatedAt = expiresAt.AddMinutes(-15),
                ExpiresAt = expiresAt,
                Tickets = seats
                    .Select(seat => new Ticket { MovieScreeningId = forScreening.Id, Seating = seat, Amount = forScreening.TicketPrice })
                    .ToList(),
            };
            db.Orders.Add(order);
            db.SaveChanges();
            return order;
        }

        [Fact]
        public async Task FindStalePendingOrdersAsync_FindsPendingOrdersWhoseHoldRanOut()
        {
            var stale = AddOrder(OrderStatus.Pending, DateTime.UtcNow.AddMinutes(-1), screening, "A1");
            AddOrder(OrderStatus.Pending, DateTime.UtcNow.AddMinutes(10), screening, "A2");
            AddOrder(OrderStatus.Paid, DateTime.UtcNow.AddMinutes(-1), screening, "A3");
            AddOrder(OrderStatus.Expired, DateTime.UtcNow.AddMinutes(-1), screening);

            var staleOrders = await service.FindStalePendingOrdersAsync(movieScreeningId: null, CancellationToken.None);

            Assert.Equal([stale.Id], staleOrders.Select(o => o.Id));
        }

        [Fact]
        public async Task FindStalePendingOrdersAsync_CanLimitTheSearchToOneScreening()
        {
            var stale = AddOrder(OrderStatus.Pending, DateTime.UtcNow.AddMinutes(-1), screening, "A1");
            AddOrder(OrderStatus.Pending, DateTime.UtcNow.AddMinutes(-1), otherScreening, "A1");

            var staleOrders = await service.FindStalePendingOrdersAsync(screening.Id, CancellationToken.None);

            Assert.Equal([stale.Id], staleOrders.Select(o => o.Id));
        }

        [Fact]
        public async Task ReleaseAsync_ExpiresTheOrderAndFreesItsSeats()
        {
            var order = AddOrder(OrderStatus.Pending, DateTime.UtcNow.AddMinutes(5), screening, "A1", "A2");

            await service.ReleaseAsync(order, CancellationToken.None);

            Assert.Equal(OrderStatus.Expired, order.Status);
            Assert.Empty(await db.Tickets.ToListAsync());
        }

        [Fact]
        public async Task ReconcileAsync_ReleasesAnUnpaidOrderWhenAsked()
        {
            var order = AddOrder(OrderStatus.Pending, DateTime.UtcNow.AddMinutes(-1), screening, "A1");

            await service.ReconcileAsync(order, releaseIfUnpaid: true, CancellationToken.None);

            Assert.Equal(OrderStatus.Expired, order.Status);
            Assert.Empty(await db.Tickets.ToListAsync());
        }

        [Fact]
        public async Task ReconcileAsync_KeepsAPendingOrderWhenNotAskedToRelease()
        {
            var order = AddOrder(OrderStatus.Pending, DateTime.UtcNow.AddMinutes(5), screening, "A1");

            await service.ReconcileAsync(order, releaseIfUnpaid: false, CancellationToken.None);

            Assert.Equal(OrderStatus.Pending, order.Status);
            Assert.Single(await db.Tickets.ToListAsync());
        }

        [Fact]
        public async Task ReconcileAsync_NeverTouchesAPaidOrder()
        {
            var order = AddOrder(OrderStatus.Paid, DateTime.UtcNow.AddMinutes(-1), screening, "A1");

            await service.ReconcileAsync(order, releaseIfUnpaid: true, CancellationToken.None);

            Assert.Equal(OrderStatus.Paid, order.Status);
            Assert.Single(await db.Tickets.ToListAsync());
        }
    }
}
