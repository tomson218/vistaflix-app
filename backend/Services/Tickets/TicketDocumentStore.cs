using backend.Domain;
using backend.Domain.TicketDocuments;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Order = backend.Domain.Orders.Order;

namespace backend.Services.Tickets
{
    /// <summary>
    /// Keeps each paid order's tickets PDF in the database. It is made once, the first time it is needed, so the
    /// e-mail and later downloads hand out the very same file.
    /// </summary>
    public class TicketDocumentStore(VistaFlixContext db)
    {
        /// <param name="order">A paid order, with its tickets and their screening and movie loaded.</param>
        public async Task<TicketDocument> GetOrCreateAsync(Order order, CancellationToken ct)
        {
            var stored = await FindAsync(order.Id, ct);

            if (stored.IsPresent())
                return stored;

            var document = new TicketDocument
            {
                OrderId = order.Id,
                FileName = TicketPdf.FileName(order.Id),
                ContentType = TicketPdf.ContentType,
                Content = TicketPdf.Render(order),
                CreatedAt = DateTime.UtcNow,
            };
            db.TicketDocuments.Add(document);

            try
            {
                await db.SaveChangesAsync(ct);
                return document;
            }
            catch (DbUpdateException exception) when (IsDuplicateOrder(exception))
            {
                // A download and the e-mail made it at the same moment: keep the one that was saved first.
                db.Entry(document).State = EntityState.Detached;
                return await FindAsync(order.Id, ct) ?? throw new InvalidOperationException($"Order {order.Id} has no tickets PDF.", exception);
            }
        }

        private Task<TicketDocument?> FindAsync(int orderId, CancellationToken ct) =>
            db.TicketDocuments.AsNoTracking().SingleOrDefaultAsync(d => d.OrderId == orderId, ct);

        private static bool IsDuplicateOrder(DbUpdateException exception) =>
            exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation };
    }
}
