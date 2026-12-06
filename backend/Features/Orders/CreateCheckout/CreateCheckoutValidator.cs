using backend.Shared.Seating;
using FastEndpoints;
using FluentValidation;

namespace backend.Features.Orders.CreateCheckout
{
    public class CreateCheckoutValidator : Validator<CreateCheckoutRequest>
    {
        public CreateCheckoutValidator()
        {
            RuleFor(x => x.MovieScreeningId).GreaterThan(0);

            RuleFor(x => x.Seats)
                .NotEmpty()
                .Must(seats => seats.Count <= SeatLayout.MaxSeatsPerOrder)
                .WithMessage($"An order can have at most {SeatLayout.MaxSeatsPerOrder} seats.")
                .Must(seats => seats.Distinct().Count() == seats.Count)
                .WithMessage("Each seat can be chosen only once.");

            RuleForEach(x => x.Seats)
                .Must(SeatLayout.IsValidSeat)
                .WithMessage("'{PropertyValue}' is not a seat in this hall.");
        }
    }
}
