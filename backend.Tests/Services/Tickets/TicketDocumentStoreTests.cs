using backend.Domain;
using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Orders;
using backend.Domain.TicketDocuments;
using backend.Domain.Tickets;
using backend.Domain.Users;
using backend.Services.Tickets;
using backend.Tests.TestSupport;
using Order = backend.Domain.Orders.Order;

namespace backend.Tests.Services.Tickets
{
    public class TicketDocumentStoreTests : IDisposable
    {
        private readonly VistaFlixContext db = TestDatabase.Create();
        private readonly TicketDocumentStore store;
        private readonly Order order;

        public TicketDocumentStoreTests()
        {
            store = new TicketDocumentStore(db);
            var screening = new MovieScreening { Name = "Matinee", Movie = new Movie { Title = "Northbound" } };
            order = new Order
            {
                User = new User { Email = "john@example.com" },
                Status = OrderStatus.Paid,
                Tickets = [new Ticket { MovieScreening = screening, Seating = "D6", Amount = 2500 }],
            };
            db.Orders.Add(order);
            db.SaveChanges();
        }

        public void Dispose() => db.Dispose();

        [Fact]
        public async Task GetOrCreateAsync_StoresTheRenderedPdf()
        {
            var document = await store.GetOrCreateAsync(order, CancellationToken.None);

            var result = db.TicketDocuments.Single();
            var expected = (order.Id, TicketPdf.FileName(order.Id), TicketPdf.ContentType, document.Content);
            Assert.Equal(expected, (result.OrderId, result.FileName, result.ContentType, result.Content));
        }

        [Fact]
        public async Task GetOrCreateAsync_ReturnsTheStoredPdf()
        {
            byte[] expected = [1, 2, 3];
            db.TicketDocuments.Add(new TicketDocument { OrderId = order.Id, FileName = "stored.pdf", ContentType = TicketPdf.ContentType, Content = expected });
            db.SaveChanges();

            var result = await store.GetOrCreateAsync(order, CancellationToken.None);

            Assert.Equal(expected, result.Content);
        }

        [Fact]
        public async Task GetOrCreateAsync_StoresOnePdfPerOrder()
        {
            await store.GetOrCreateAsync(order, CancellationToken.None);
            await store.GetOrCreateAsync(order, CancellationToken.None);

            var result = db.TicketDocuments.Count();

            Assert.Equal(1, result);
        }
    }
}
