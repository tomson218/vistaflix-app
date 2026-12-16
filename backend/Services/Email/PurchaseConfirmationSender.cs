using System.Diagnostics.CodeAnalysis;
using backend.Domain;
using backend.Services.Payments;
using backend.Services.Tickets;
using backend.Shared.Seating;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Order = backend.Domain.Orders.Order;

namespace backend.Services.Email
{
    /// <summary>
    /// E-mails the customer their tickets once an order is paid. A failure is logged, never thrown:
    /// the payment has gone through either way, and the tickets are in My tickets.
    /// </summary>
    public class PurchaseConfirmationSender(
        VistaFlixContext db,
        IEmailSender emailSender,
        TicketDocumentStore ticketDocuments,
        IOptions<PaymentSettings> paymentOptions,
        ILogger<PurchaseConfirmationSender> logger)
    {
        public async Task SendAsync(int orderId, CancellationToken ct)
        {
            try
            {
                var order = await db.Orders
                    .AsNoTracking()
                    .Include(o => o.User)
                    .Include(o => o.Tickets)
                    .ThenInclude(t => t.MovieScreening)
                    .ThenInclude(ms => ms.Movie)
                    .SingleOrDefaultAsync(o => o.Id == orderId, ct);

                if (!HasTickets(order))
                {
                    logger.LogWarning("Order {OrderId} has no tickets, so no confirmation e-mail was sent.", orderId);
                    return;
                }

                var seats = SeatLayout.Sort(order.Tickets.Select(t => t.Seating));
                var screening = order.Tickets[0].MovieScreening;
                var ticketsPdf = await TicketsPdfAttachmentAsync(order, ct);
                var message = PurchaseConfirmationEmail.Compose(order, order.User, screening, seats, paymentOptions.Value.FrontendBaseUrl, ticketsPdf);

                await emailSender.SendAsync(message, ct);

                logger.LogInformation("Sent the confirmation e-mail for order {OrderId}.", orderId);
            }
            catch (Exception exception) when (exception is not OperationCanceledException)
            {
                logger.LogError(exception, "Sending the confirmation e-mail for order {OrderId} failed.", orderId);
            }
        }

        // Without the PDF the e-mail still says what was bought and links to the tickets, so it goes out anyway.
        private async Task<EmailAttachment?> TicketsPdfAttachmentAsync(Order order, CancellationToken ct)
        {
            try
            {
                var document = await ticketDocuments.GetOrCreateAsync(order, ct);

                return new EmailAttachment(document.FileName, document.ContentType, document.Content);
            }
            catch (Exception exception) when (exception is not OperationCanceledException)
            {
                logger.LogError(exception, "Making the tickets PDF for order {OrderId} failed, so the e-mail goes without it.", order.Id);
                return null;
            }
        }

        // Every paid order has tickets; a missing order or an empty one would be a bug elsewhere.
        private static bool HasTickets([NotNullWhen(true)] Order? order) => order.IsPresent() && order.Tickets.Count > 0;
    }
}
