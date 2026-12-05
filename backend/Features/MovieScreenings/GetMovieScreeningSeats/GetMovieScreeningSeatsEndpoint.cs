using backend.Domain;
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
            var screeningExists = await db.MovieScreenings.AnyAsync(ms => ms.Id == req.Id, ct);

            if (!screeningExists)
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            var takenSeats = await db.Tickets
                .Where(t => t.MovieScreeningId == req.Id)
                .Select(t => t.Seating)
                .Distinct()
                .OrderBy(seat => seat)
                .ToListAsync(ct);

            await Send.OkAsync(new GetMovieScreeningSeatsResponse(takenSeats), ct);
        }
    }
}
