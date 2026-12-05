using backend.Domain;
using backend.Domain.MovieScreenings;
using backend.Shared.Pagination;
using FastEndpoints;

namespace backend.Features.MovieScreenings.GetAllMovieScreenings
{
    /// <summary>Returns one page of screenings, earliest first, optionally limited to a date range.</summary>
    public class GetAllMovieScreeningsEndpoint(VistaFlixContext db) : Endpoint<GetAllMovieScreeningsRequest, GetAllMovieScreeningsResponse>
    {
        public override void Configure()
        {
            Get("");
            Group<MovieScreeningsGroup>();
        }

        public override async Task HandleAsync(GetAllMovieScreeningsRequest req, CancellationToken ct)
        {
            var (movieScreenings, pageInfo) = await FilterByDate(db.MovieScreenings, req)
                .OrderBy(ms => ms.ScreeningDateTime)
                .ThenBy(ms => ms.Id)
                .Select(ms => new GetAllMovieScreeningsResponse.MovieScreeningDto(ms.Id, ms.MovieId, ms.Name, ms.Description, ms.CinemaHall, ms.ScreeningDateTime, ms.TicketPrice))
                .ToPageAsync(req, ct);

            await Send.OkAsync(new GetAllMovieScreeningsResponse(movieScreenings, pageInfo), ct);
        }

        private static IQueryable<MovieScreening> FilterByDate(IQueryable<MovieScreening> screenings, GetAllMovieScreeningsRequest req)
        {
            var hasFrom = req.From.HasValue;
            var hasTo = req.To.HasValue;

            if (hasFrom)
            {
                var from = ToUtc(req.From.GetValueOrDefault());
                screenings = screenings.Where(ms => ms.ScreeningDateTime >= from);
            }

            if (hasTo)
            {
                var to = ToUtc(req.To.GetValueOrDefault());
                screenings = screenings.Where(ms => ms.ScreeningDateTime < to);
            }

            return screenings;
        }

        // Postgres "timestamp with time zone" columns only accept UTC values.
        private static DateTime ToUtc(DateTime value) => value.ToUniversalTime();
    }
}
