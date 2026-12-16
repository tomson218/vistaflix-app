using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Orders;
using backend.Domain.Users;
using backend.Services.Email;
using backend.Services.Payments;

namespace backend.Tests.Services.Email
{
    public class PurchaseConfirmationEmailTests
    {
        private const string FrontendUrl = "http://localhost:5173/";

        private static readonly List<string> Seats = ["D6", "D7"];

        private static readonly User Customer = new() { FirstName = "John", LastName = "Smith", Email = "john@example.com" };

        private static readonly Order PaidOrder = new() { Id = 12, TotalAmount = 5800, Status = OrderStatus.Paid };

        private static MovieScreening Screening(string title = "Paper Moon Robots") => new()
        {
            Name = "Matinee",
            CinemaHall = "Hall A",
            ScreeningDateTime = new DateTime(2026, 12, 7, 11, 30, 0, DateTimeKind.Utc),
            Movie = new Movie { Title = title },
        };

        private static EmailMessage Compose(User? user = null, MovieScreening? screening = null) =>
            PurchaseConfirmationEmail.Compose(PaidOrder, user ?? Customer, screening ?? Screening(), Seats, FrontendUrl);

        [Fact]
        public void Compose_GoesToTheCustomer()
        {
            var result = Compose();

            var expected = new { To = Customer.Email, ToName = "John Smith" };
            Assert.Equal(expected, new { result.To, result.ToName });
        }

        [Fact]
        public void Compose_NamesTheFilmInTheSubject()
        {
            var result = Compose().Subject;

            var expected = "Your tickets for Paper Moon Robots";
            Assert.Equal(expected, result);
        }

        [Fact]
        public void Compose_ListsWhenWhereAndWhichSeats()
        {
            var result = Compose().TextBody;

            Assert.Contains(CheckoutLineItem.Description(Screening(), Seats), result);
        }

        [Fact]
        public void Compose_ShowsTheTotal()
        {
            var result = Compose().TextBody;

            Assert.Contains($"Total: {PurchaseConfirmationEmail.FormatPrice(PaidOrder.TotalAmount)}", result);
        }

        [Fact]
        public void Compose_LinksToTheOrdersTickets()
        {
            var result = Compose().HtmlBody;

            Assert.Contains("href=\"http://localhost:5173/tickets?order=12\"", result);
        }

        [Fact]
        public void Compose_AttachesTheTicketsPdf()
        {
            var ticketsPdf = new EmailAttachment("tickets.pdf", "application/pdf", [1, 2, 3]);

            var result = PurchaseConfirmationEmail.Compose(PaidOrder, Customer, Screening(), Seats, FrontendUrl, ticketsPdf);

            List<EmailAttachment> expected = [ticketsPdf];
            Assert.Equal(expected, result.Attachments);
        }

        [Fact]
        public void Compose_MentionsTheAttachedPdf()
        {
            var ticketsPdf = new EmailAttachment("tickets.pdf", "application/pdf", [1, 2, 3]);

            var result = PurchaseConfirmationEmail.Compose(PaidOrder, Customer, Screening(), Seats, FrontendUrl, ticketsPdf).TextBody;

            Assert.Contains(PurchaseConfirmationEmail.TicketsPdfNote, result);
        }

        [Fact]
        public void Compose_WithoutAPdf_DoesNotMentionOne()
        {
            var result = Compose().HtmlBody;

            Assert.DoesNotContain(PurchaseConfirmationEmail.TicketsPdfNote, result);
        }

        [Fact]
        public void Compose_EncodesTheFilmTitleInTheHtml()
        {
            var result = Compose(screening: Screening("Love & <Thunder>")).HtmlBody;

            Assert.Contains("Love &amp; &lt;Thunder&gt;", result);
        }

        [Fact]
        public void Compose_GreetsACustomerWithoutAFirstName()
        {
            var result = Compose(user: new User { Email = Customer.Email }).TextBody;

            Assert.StartsWith("Hello,", result);
        }

        [Fact]
        public void FormatPrice_ShowsZlotyWithAComma()
        {
            var result = PurchaseConfirmationEmail.FormatPrice(5800);

            // A no-break space before "zł", as the browser's Intl puts it.
            var expected = "58,00 zł";
            Assert.Equal(expected, result);
        }
    }
}
