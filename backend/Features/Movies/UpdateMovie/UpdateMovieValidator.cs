using FluentValidation;

namespace backend.Features.Movies.UpdateMovie
{
    public class UpdateMovieValidator : MovieDetailsValidator<UpdateMovieRequest>
    {
        public UpdateMovieValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
