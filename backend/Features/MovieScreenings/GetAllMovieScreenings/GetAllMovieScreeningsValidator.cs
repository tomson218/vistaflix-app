using backend.Shared.Pagination;
using FluentValidation;

namespace backend.Features.MovieScreenings.GetAllMovieScreenings
{
    public class GetAllMovieScreeningsValidator : PagedRequestValidator<GetAllMovieScreeningsRequest>
    {
        public GetAllMovieScreeningsValidator()
        {
            RuleFor(x => x.To)
                .GreaterThan(x => x.From)
                .When(HasDateRange)
                .WithMessage("'To' must be later than 'From'.");
        }

        private static bool HasDateRange(GetAllMovieScreeningsRequest request)
        {
            var hasFrom = request.From.HasValue;
            var hasTo = request.To.HasValue;

            return hasFrom && hasTo;
        }
    }
}
