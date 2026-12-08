using backend.Features.MovieScreenings.CreateMovieScreening;
using FastEndpoints;
using FluentValidation;

namespace backend.Features.MovieScreenings.UpdateMovieScreening
{
    public class UpdateMovieScreeningValidator : Validator<UpdateMovieScreeningRequest>
    {
        public UpdateMovieScreeningValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
            RuleFor(x => x.MovieId).GreaterThan(0);
            RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
            RuleFor(x => x.Description).NotEmpty().MaximumLength(500);
            RuleFor(x => x.CinemaHall).NotEmpty().MaximumLength(50);
            RuleFor(x => x.ScreeningDateTime).NotEmpty();
            RuleFor(x => x.TicketPrice).InclusiveBetween(1, CreateMovieScreeningValidator.MaxTicketPrice);
        }
    }
}
