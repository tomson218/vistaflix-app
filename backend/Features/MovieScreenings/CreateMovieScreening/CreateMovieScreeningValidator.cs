using FastEndpoints;
using FluentValidation;

namespace backend.Features.MovieScreenings.CreateMovieScreening
{
    public class CreateMovieScreeningValidator : Validator<CreateMovieScreeningRequest>
    {
        /// <summary>1000 PLN in grosze: well above any real ticket, low enough to catch a typo.</summary>
        public const int MaxTicketPrice = 100_000;

        public CreateMovieScreeningValidator()
        {
            RuleFor(x => x.MovieId).GreaterThan(0);
            RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
            RuleFor(x => x.Description).NotEmpty().MaximumLength(500);
            RuleFor(x => x.CinemaHall).NotEmpty().MaximumLength(50);
            RuleFor(x => x.ScreeningDateTime).NotEmpty();
            RuleFor(x => x.TicketPrice).InclusiveBetween(1, MaxTicketPrice);
        }
    }
}
