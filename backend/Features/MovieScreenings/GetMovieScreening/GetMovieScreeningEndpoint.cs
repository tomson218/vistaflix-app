using backend.Services;
using backend.Domain;
using backend.Domain.MovieScreenings;
using backend.Features.MovieScreenings;
using FastEndpoints;
using System.Diagnostics.CodeAnalysis;

namespace backend.Features.MovieScreenings.GetMovieScreening
{
    public class GetMovieScreeningEndpoint(VistaFlixContext db) : Endpoint<GetMovieScreeningRequest, GetMovieScreeningResponse>
    {
        public override void Configure()
        {
            Get("/{Id}");
            Group<MovieScreeningsGroup>();
        }

        public override async Task HandleAsync(GetMovieScreeningRequest req, CancellationToken ct)
        {
            var movieScreening = await db.MovieScreenings.FindAsync(req.Id);

            if (!ScreeningExists(movieScreening))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            await Send.OkAsync(new GetMovieScreeningResponse(movieScreening.Id, movieScreening.MovieId, movieScreening.Name, movieScreening.Description, 
                movieScreening.CinemaHall, movieScreening.ScreeningDateTime, movieScreening.TicketPrice), ct);
        }

        private static bool ScreeningExists([NotNullWhen(true)] MovieScreening? movieScreening) => movieScreening.IsPresent();
    }
}
