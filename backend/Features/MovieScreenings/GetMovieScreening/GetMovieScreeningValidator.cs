using FastEndpoints;
using FluentValidation;

namespace backend.Features.MovieScreenings.GetMovieScreening
{
    public class GetMovieScreeningValidator : Validator<GetMovieScreeningRequest>
    {
        public GetMovieScreeningValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
