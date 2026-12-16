using System.Text;
using System.Text.RegularExpressions;
using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Tickets;
using backend.Services.Tickets;
using Order = backend.Domain.Orders.Order;

namespace backend.Tests.Services.Tickets
{
    public partial class TicketPdfTests
    {
        // A PDF lists each page as an object of type /Page (the page tree is /Pages).
        [GeneratedRegex(@"/Type\s*/Page\b")]
        private static partial Regex PageObject();

        private static Order OrderWithSeats(params string[] seats)
        {
            var screening = new MovieScreening
            {
                Name = "Matinee",
                CinemaHall = "Hall A",
                ScreeningDateTime = new DateTime(2026, 12, 7, 11, 30, 0, DateTimeKind.Utc),
                Movie = new Movie { Title = "Northbound" },
            };

            return new Order
            {
                Id = 42,
                Tickets = seats.Select((seat, index) => new Ticket
                {
                    Id = index + 1,
                    OrderId = 42,
                    Seating = seat,
                    Amount = 2500,
                    MovieScreening = screening,
                }).ToList(),
            };
        }

        [Fact]
        public void Render_MakesAPdf()
        {
            var result = TicketPdf.Render(OrderWithSeats("D6"));

            Assert.Equal("%PDF", Encoding.ASCII.GetString(result, 0, 4));
        }

        [Fact]
        public void Render_MakesOnePagePerTicket()
        {
            var pdf = TicketPdf.Render(OrderWithSeats("D6", "D7", "D8"));

            var result = PageObject().Count(Encoding.Latin1.GetString(pdf));

            Assert.Equal(3, result);
        }

        [Fact]
        public void FileName_NamesTheOrder()
        {
            var result = TicketPdf.FileName(42);

            Assert.Equal("vistaflix-order-42-tickets.pdf", result);
        }

        [Fact]
        public void QrPayload_IdentifiesTheTicketOrderAndSeat()
        {
            var ticket = new Ticket { Id = 7, OrderId = 42, Seating = "D6" };

            var result = TicketPdf.QrPayload(ticket);

            Assert.Equal("VISTAFLIX-TICKET:7:ORDER:42:SEAT:D6", result);
        }
    }
}
