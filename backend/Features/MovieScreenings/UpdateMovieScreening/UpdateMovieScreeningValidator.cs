using FluentValidation;

namespace backend.Features.MovieScreenings.UpdateMovieScreening
{
    public class UpdateMovieScreeningValidator : MovieScreeningDetailsValidator<UpdateMovieScreeningRequest>
    {
        public UpdateMovieScreeningValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
