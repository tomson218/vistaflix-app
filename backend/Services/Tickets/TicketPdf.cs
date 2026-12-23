using backend.Domain.MovieScreenings;
using backend.Domain.Tickets;
using backend.Services.Email;
using backend.Services.Payments;
using backend.Shared.Seating;
using QRCoder;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Order = backend.Domain.Orders.Order;

namespace backend.Services.Tickets
{
    /// <summary>An order's tickets as a PDF, one page per seat, each with a QR code to show at the door.</summary>
    public static class TicketPdf
    {
        public const string ContentType = "application/pdf";

        // The app's marquee amber, darkened so it stays readable on white paper.
        private const string BrandColor = "#9A5B00";
        private const int QrPixelsPerModule = 10;

        static TicketPdf()
        {
            // QuestPDF is free under its Community license for companies with under $1M yearly revenue.
            QuestPDF.Settings.License = LicenseType.Community;
        }

        /// <summary>"vistaflix-order-42-tickets.pdf"</summary>
        public static string FileName(int orderId) => $"vistaflix-order-{orderId}-tickets.pdf";

        /// <summary>What a ticket's QR code holds: enough for the staff at the door to find the ticket and its order.</summary>
        public static string QrPayload(Ticket ticket) => $"VISTAFLIX-TICKET:{ticket.Id}:ORDER:{ticket.OrderId}:SEAT:{ticket.Seating}";

        /// <param name="order">A paid order, with its tickets and their screening and movie loaded.</param>
        public static byte[] Render(Order order)
        {
            var tickets = SeatLayout.Sort(order.Tickets, t => t.Seating);

            return Document.Create(document =>
            {
                foreach (var ticket in tickets)
                    document.Page(page => TicketPage(page, order, ticket));
            })
            .WithMetadata(new DocumentMetadata { Title = $"VistaFlix tickets – order #{order.Id}", Author = "VistaFlix" })
            .GeneratePdf();
        }

        private static void TicketPage(PageDescriptor page, Order order, Ticket ticket)
        {
            var screening = ticket.MovieScreening;

            page.Size(PageSizes.A5.Landscape());
            page.Margin(32);
            page.DefaultTextStyle(text => text.FontSize(12).FontColor(Colors.Grey.Darken3));

            page.Header().Row(row =>
            {
                row.RelativeItem().Text("VistaFlix").FontSize(22).Bold().FontColor(BrandColor);
                row.AutoItem().AlignBottom().Text($"Order #{order.Id}").FontColor(Colors.Grey.Darken1);
            });

            page.Content().PaddingVertical(16).Row(row =>
            {
                row.RelativeItem().Column(column => TicketDetails(column, screening, ticket));
                row.ConstantItem(150).AlignMiddle().Image(QrCode(QrPayload(ticket)));
            });

            page.Footer().Text("Show this ticket at the entrance, printed or on your phone.").FontSize(9).FontColor(Colors.Grey.Darken1);
        }

        private static void TicketDetails(ColumnDescriptor column, MovieScreening screening, Ticket ticket)
        {
            column.Spacing(6);
            column.Item().Text(screening.Movie.Title).FontSize(20).Bold();
            column.Item().Text(screening.Name).FontSize(14);
            column.Item().PaddingTop(8).Text(CheckoutLineItem.Description(screening, [ticket.Seating]));
            column.Item().Text($"Seat {ticket.Seating}").FontSize(28).Bold().FontColor(BrandColor);
            column.Item().Text($"Price: {PurchaseConfirmationEmail.FormatPrice(ticket.Amount)}");
        }

        private static byte[] QrCode(string payload)
        {
            using var generator = new QRCodeGenerator();
            using var data = generator.CreateQrCode(payload, QRCodeGenerator.ECCLevel.Q);

            return new PngByteQRCode(data).GetGraphic(QrPixelsPerModule);
        }
    }
}
