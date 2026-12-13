using FastEndpoints;
using FluentValidation;

namespace backend.Features.MovieScreenings.DeleteMovieScreening
{
    public class DeleteMovieScreeningValidator : Validator<DeleteMovieScreeningRequest>
    {
        public DeleteMovieScreeningValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
