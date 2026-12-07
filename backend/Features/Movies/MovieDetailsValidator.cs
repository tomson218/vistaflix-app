using FastEndpoints;
using FluentValidation;

namespace backend.Features.Movies
{
    /// <summary>Rules shared by creating and updating a film.</summary>
    public abstract class MovieDetailsValidator<TRequest> : Validator<TRequest> where TRequest : IMovieDetails
    {
        public const int MaxTitleLength = 200;
        public const int MaxOverviewLength = 2000;
        public const int MaxImagePathLength = 500;
        public const string LanguageCodeMessage = "Use a two-letter language code, e.g. 'en'.";
        public const string DuplicateGenresMessage = "Each genre can be chosen only once.";

        protected MovieDetailsValidator()
        {
            RuleFor(x => x.Title).NotEmpty().MaximumLength(MaxTitleLength);
            RuleFor(x => x.OriginalTitle).NotEmpty().MaximumLength(MaxTitleLength);
            RuleFor(x => x.OriginalLanguage).Matches("^[a-z]{2}$").WithMessage(LanguageCodeMessage);
            RuleFor(x => x.Overview).NotEmpty().MaximumLength(MaxOverviewLength);

            RuleFor(x => x.Genres)
                .NotEmpty()
                .Must(genres => genres.Distinct().Count() == genres.Count)
                .WithMessage(DuplicateGenresMessage);
            RuleForEach(x => x.Genres).IsInEnum();

            RuleFor(x => x.ReleaseDate).NotEmpty();
            // Empty paths are allowed: the frontend shows its placeholder image.
            RuleFor(x => x.PosterPath).NotNull().MaximumLength(MaxImagePathLength);
            RuleFor(x => x.BackdropPath).NotNull().MaximumLength(MaxImagePathLength);
        }
    }
}
