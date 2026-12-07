using FastEndpoints;
using FluentValidation;

namespace backend.Features.Movies.DeleteMovie
{
    public class DeleteMovieValidator : Validator<DeleteMovieRequest>
    {
        public DeleteMovieValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
