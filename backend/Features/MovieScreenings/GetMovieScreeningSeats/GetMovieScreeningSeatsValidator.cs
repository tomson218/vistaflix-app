using FastEndpoints;
using FluentValidation;

namespace backend.Features.MovieScreenings.GetMovieScreeningSeats
{
    public class GetMovieScreeningSeatsValidator : Validator<GetMovieScreeningSeatsRequest>
    {
        public GetMovieScreeningSeatsValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
