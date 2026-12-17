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
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace backend.Tests.Services.Email
{
    public class PurchaseConfirmationSenderTests : IDisposable
    {
        private readonly VistaFlixContext db = TestDatabase.Create();
        private readonly RecordingEmailSender emailSender = new();
        private readonly PurchaseConfirmationSender sender;

        public PurchaseConfirmationSenderTests()
        {
            sender = new PurchaseConfirmationSender(db, emailSender, new TicketDocumentStore(db), Options.Create(new PaymentSettings()),
                NullLogger<PurchaseConfirmationSender>.Instance);
        }

        public void Dispose() => db.Dispose();

        private int AddPaidOrder(params string[] seats)
        {
            var screening = new MovieScreening { Name = "Matinee", Movie = new Movie { Title = "Northbound" }, TicketPrice = 2500 };
            var order = new Order
            {
                User = new User { FirstName = "John", Email = "john@example.com" },
                Status = OrderStatus.Paid,
                TotalAmount = seats.Length * screening.TicketPrice,
                Tickets = seats.Select(seat => new Ticket { MovieScreening = screening, Seating = seat, Amount = 2500 }).ToList(),
            };
            db.Orders.Add(order);
            db.SaveChanges();

            return order.Id;
        }

        [Fact]
        public async Task SendAsync_EmailsTheBuyer()
        {
            var orderId = AddPaidOrder("D6");

            await sender.SendAsync(orderId, CancellationToken.None);

            List<string> expected = ["john@example.com"];
            Assert.Equal(expected, emailSender.Sent.Select(message => message.To));
        }

        [Fact]
        public async Task SendAsync_ListsTheSeatsInOrder()
        {
            var orderId = AddPaidOrder("D10", "D6");

            await sender.SendAsync(orderId, CancellationToken.None);

            Assert.Contains("Seats D6, D10", emailSender.Sent.Single().TextBody);
        }

        [Fact]
        public async Task SendAsync_AttachesTheTicketsPdf()
        {
            var orderId = AddPaidOrder("D6");

            await sender.SendAsync(orderId, CancellationToken.None);

            var result = emailSender.Sent.Single().Attachments.Single();
            Assert.Equal((TicketPdf.FileName(orderId), TicketPdf.ContentType), (result.FileName, result.ContentType));
        }

        [Fact]
        public async Task SendAsync_StoresTheAttachedPdf()
        {
            var orderId = AddPaidOrder("D6");

            await sender.SendAsync(orderId, CancellationToken.None);

            var result = db.TicketDocuments.Single(d => d.OrderId == orderId).Content;
            var expected = emailSender.Sent.Single().Attachments.Single().Content;
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task SendAsync_SendsNothingForAnOrderWithoutTickets()
        {
            var orderId = AddPaidOrder();

            await sender.SendAsync(orderId, CancellationToken.None);

            Assert.Empty(emailSender.Sent);
        }

        [Fact]
        public async Task SendAsync_KeepsQuietWhenTheMailServerFails()
        {
            var orderId = AddPaidOrder("D6");
            emailSender.Fails = true;

            var result = await Record.ExceptionAsync(() => sender.SendAsync(orderId, CancellationToken.None));

            Assert.Null(result);
        }
    }
}
