using FastEndpoints;
using FluentValidation;

namespace backend.Features.MovieScreenings
{
    /// <summary>Rules shared by creating and updating a screening.</summary>
    public abstract class MovieScreeningDetailsValidator<TRequest> : Validator<TRequest> where TRequest : IMovieScreeningDetails
    {
        public const int MaxNameLength = 100;
        public const int MaxDescriptionLength = 500;
        public const int MaxCinemaHallLength = 50;
        /// <summary>1000 PLN in grosze: well above any real ticket, low enough to catch a typo.</summary>
        public const int MaxTicketPrice = 100_000;

        protected MovieScreeningDetailsValidator()
        {
            RuleFor(x => x.MovieId).GreaterThan(0);
            RuleFor(x => x.Name).NotEmpty().MaximumLength(MaxNameLength);
            RuleFor(x => x.Description).NotEmpty().MaximumLength(MaxDescriptionLength);
            RuleFor(x => x.CinemaHall).NotEmpty().MaximumLength(MaxCinemaHallLength);
            RuleFor(x => x.ScreeningDateTime).NotEmpty();
            RuleFor(x => x.TicketPrice).InclusiveBetween(1, MaxTicketPrice);
        }
    }
}
