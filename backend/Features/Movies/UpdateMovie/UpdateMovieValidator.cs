using backend.Features.Movies.CreateMovie;
using FastEndpoints;
using FluentValidation;

namespace backend.Features.Movies.UpdateMovie
{
    public class UpdateMovieValidator : Validator<UpdateMovieRequest>
    {
        public UpdateMovieValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
            RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
            RuleFor(x => x.OriginalTitle).NotEmpty().MaximumLength(200);
            RuleFor(x => x.OriginalLanguage).Matches("^[a-z]{2}$").WithMessage(CreateMovieValidator.LanguageCodeMessage);
            RuleFor(x => x.Overview).NotEmpty().MaximumLength(2000);
            RuleFor(x => x.Genres)
                .NotEmpty()
                .Must(genres => genres.Distinct().Count() == genres.Count)
                .WithMessage(CreateMovieValidator.DuplicateGenresMessage);
            RuleForEach(x => x.Genres).IsInEnum();
            RuleFor(x => x.ReleaseDate).NotEmpty();
            RuleFor(x => x.PosterPath).NotNull().MaximumLength(500);
            RuleFor(x => x.BackdropPath).NotNull().MaximumLength(500);
        }
    }
}
