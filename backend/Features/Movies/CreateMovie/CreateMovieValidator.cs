using FastEndpoints;
using FluentValidation;

namespace backend.Features.Movies.CreateMovie
{
    public class CreateMovieValidator : Validator<CreateMovieRequest>
    {
        public const string LanguageCodeMessage = "Use a two-letter language code, e.g. 'en'.";
        public const string DuplicateGenresMessage = "Each genre can be chosen only once.";

        public CreateMovieValidator()
        {
            RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
            RuleFor(x => x.OriginalTitle).NotEmpty().MaximumLength(200);
            RuleFor(x => x.OriginalLanguage).Matches("^[a-z]{2}$").WithMessage(LanguageCodeMessage);
            RuleFor(x => x.Overview).NotEmpty().MaximumLength(2000);
            RuleFor(x => x.Genres)
                .NotEmpty()
                .Must(genres => genres.Distinct().Count() == genres.Count)
                .WithMessage(DuplicateGenresMessage);
            RuleForEach(x => x.Genres).IsInEnum();
            RuleFor(x => x.ReleaseDate).NotEmpty();
            // Empty paths are allowed: the frontend shows its placeholder image.
            RuleFor(x => x.PosterPath).NotNull().MaximumLength(500);
            RuleFor(x => x.BackdropPath).NotNull().MaximumLength(500);
        }
    }
}
