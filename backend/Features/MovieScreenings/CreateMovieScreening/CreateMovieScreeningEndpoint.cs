using backend.Domain;
using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Users;
using backend.Services;
using FastEndpoints;
using System.Diagnostics.CodeAnalysis;

namespace backend.Features.MovieScreenings.CreateMovieScreening
{
    /// <summary>Schedules a screening of a film (admins only).</summary>
    public class CreateMovieScreeningEndpoint(VistaFlixContext db)
        : Endpoint<CreateMovieScreeningRequest, CreateMovieScreeningResponse>
    {
        public const string UnknownMovieMessage = "There is no film with this id.";

        public override void Configure()
        {
            Post("");
            Group<MovieScreeningsGroup>();
            Roles(nameof(UserRole.Admin));
            Description(x => x.Produces<CreateMovieScreeningResponse>(201).Produces(403));
        }

        public override async Task HandleAsync(CreateMovieScreeningRequest req, CancellationToken ct)
        {
            var movie = await db.Movies.FindAsync([req.MovieId], ct);

            if (!MovieExists(movie))
            {
                AddError(x => x.MovieId, UnknownMovieMessage);
                await Send.ErrorsAsync(cancellation: ct);
                return;
            }

            var screening = new MovieScreening
            {
                // Set the navigation, not only MovieId: its default is a new, empty Movie that EF would insert.
                Movie = movie,
                Name = req.Name.Trim(),
                Description = req.Description.Trim(),
                CinemaHall = req.CinemaHall.Trim(),
                // PostgreSQL only stores UTC dates.
                ScreeningDateTime = req.ScreeningDateTime.ToUniversalTime(),
                TicketPrice = req.TicketPrice,
            };

            db.MovieScreenings.Add(screening);
            await db.SaveChangesAsync(ct);

            await Send.ResponseAsync(new CreateMovieScreeningResponse(screening.Id), StatusCodes.Status201Created, ct);
        }

        private static bool MovieExists([NotNullWhen(true)] Movie? movie) => movie.IsPresent();
    }
}
