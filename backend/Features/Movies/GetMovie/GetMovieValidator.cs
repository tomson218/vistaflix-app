using FastEndpoints;
using FluentValidation;

namespace backend.Features.Movies.GetMovie
{
    public class GetMovieValidator : Validator<GetMovieRequest>
    {
        public GetMovieValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
