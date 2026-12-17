using System.Diagnostics.CodeAnalysis;
using backend.Domain;
using backend.Domain.Orders;
using backend.Services;
using backend.Services.Tickets;
using FastEndpoints;
using Microsoft.EntityFrameworkCore;
using Order = backend.Domain.Orders.Order;

namespace backend.Features.Orders.GetTicketsPdf
{
    /// <summary>The PDF with a paid order's tickets, the same file the confirmation e-mail carried.</summary>
    public class GetTicketsPdfEndpoint(VistaFlixContext db, TicketDocumentStore ticketDocuments) : Endpoint<GetTicketsPdfRequest>
    {
        public override void Configure()
        {
            Get("/{Id}/tickets-pdf");
            Group<OrdersGroup>();
            Description(x => x
                .Produces(200, typeof(byte[]), TicketPdf.ContentType)
                .Produces(403)
                .Produces(404));
        }

        public override async Task HandleAsync(GetTicketsPdfRequest req, CancellationToken ct)
        {
            var order = await db.Orders
                .AsNoTracking()
                .Include(o => o.Tickets)
                .ThenInclude(t => t.MovieScreening)
                .ThenInclude(ms => ms.Movie)
                .SingleOrDefaultAsync(o => o.Id == req.Id, ct);

            if (!OrderExists(order))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            if (!CanAccessOrder(order))
            {
                await Send.ForbiddenAsync(ct);
                return;
            }

            if (!HasTickets(order))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            // Orders paid before e-mails had a PDF get theirs made and stored on the first download.
            var document = await ticketDocuments.GetOrCreateAsync(order, ct);

            await Send.BytesAsync(document.Content, document.FileName, document.ContentType, cancellation: ct);
        }

        private static bool OrderExists([NotNullWhen(true)] Order? order) => order.IsPresent();

        // Only the order's owner (or an admin) may download its tickets.
        private bool CanAccessOrder(Order order) => User.CanAccessDataOf(order.UserId);

        // Pending, cancelled and expired orders hold no valid tickets to print.
        private static bool HasTickets(Order order) => order.Status == OrderStatus.Paid && order.Tickets.Count > 0;
    }
}
