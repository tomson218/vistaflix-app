using backend.Domain;
using backend.Domain.Orders;
using FastEndpoints;
using Microsoft.EntityFrameworkCore;

namespace backend.Features.MovieScreenings.GetMovieScreeningSeats
{
    /// <summary>Returns which seats are already taken for a screening, for the seat picker.</summary>
    public class GetMovieScreeningSeatsEndpoint(VistaFlixContext db)
        : Endpoint<GetMovieScreeningSeatsRequest, GetMovieScreeningSeatsResponse>
    {
        public override void Configure()
        {
            Get("/{Id}/seats");
            Group<MovieScreeningsGroup>();
        }

        public override async Task HandleAsync(GetMovieScreeningSeatsRequest req, CancellationToken ct)
        {
            if (!await ScreeningExistsAsync(req.Id, ct))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            var now = DateTime.UtcNow;

            var screeningTickets = db.Tickets.Where(t => t.MovieScreeningId == req.Id);

            var soldSeats = screeningTickets
                .Where(t => t.Order.Status == OrderStatus.Paid)
                .Select(t => t.Seating);

            // Held for a payment in progress: the order is pending and its seat hold hasn't run out.
            var heldSeats = screeningTickets
                .Where(t => t.Order.Status == OrderStatus.Pending)
                .Where(t => t.Order.ExpiresAt > now)
                .Select(t => t.Seating);

            var takenSeats = await soldSeats
                .Concat(heldSeats)
                .Distinct()
                .OrderBy(seat => seat)
                .ToListAsync(ct);

            await Send.OkAsync(new GetMovieScreeningSeatsResponse(takenSeats), ct);
        }

        private Task<bool> ScreeningExistsAsync(int screeningId, CancellationToken ct) =>
            db.MovieScreenings.AnyAsync(ms => ms.Id == screeningId, ct);
    }
}
