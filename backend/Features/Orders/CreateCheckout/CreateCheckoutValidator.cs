using backend.Shared.Seating;
using FastEndpoints;
using FluentValidation;

namespace backend.Features.Orders.CreateCheckout
{
    public class CreateCheckoutValidator : Validator<CreateCheckoutRequest>
    {
        public static readonly string TooManySeatsMessage = $"An order can have at most {SeatLayout.MaxSeatsPerOrder} seats.";
        public const string DuplicateSeatsMessage = "Each seat can be chosen only once.";

        public static string UnknownSeatMessage(string seat) => $"'{seat}' is not a seat in this hall.";

        public CreateCheckoutValidator()
        {
            RuleFor(x => x.MovieScreeningId).GreaterThan(0);

            RuleFor(x => x.Seats)
                .NotEmpty()
                .Must(seats => seats.Count <= SeatLayout.MaxSeatsPerOrder)
                .WithMessage(TooManySeatsMessage)
                .Must(seats => seats.Distinct().Count() == seats.Count)
                .WithMessage(DuplicateSeatsMessage);

            RuleForEach(x => x.Seats)
                .Must(SeatLayout.IsValidSeat)
                .WithMessage((request, seat) => UnknownSeatMessage(seat));
        }
    }
}
