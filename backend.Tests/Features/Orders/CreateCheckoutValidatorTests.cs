using backend.Features.Orders.CreateCheckout;
using backend.Shared.Seating;

namespace backend.Tests.Features.Orders
{
    public class CreateCheckoutValidatorTests
    {
        private readonly CreateCheckoutValidator validator = new();

        [Fact]
        public void AcceptsAValidOrder()
        {
            var request = new CreateCheckoutRequest(1, ["D6", "D7"]);

            var result = validator.Validate(request);

            Assert.True(result.IsValid);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-1)]
        public void RejectsAScreeningIdBelowOne(int movieScreeningId)
        {
            var request = new CreateCheckoutRequest(movieScreeningId, ["A1"]);

            var result = validator.Validate(request);

            var expected = nameof(CreateCheckoutRequest.MovieScreeningId);
            Assert.Contains(result.Errors, error => error.PropertyName == expected);
        }

        [Fact]
        public void RejectsAnOrderWithoutSeats()
        {
            var request = new CreateCheckoutRequest(1, []);

            var result = validator.Validate(request);

            Assert.False(result.IsValid);
        }

        [Fact]
        public void RejectsMoreSeatsThanTheLimit()
        {
            var seats = Enumerable.Range(1, SeatLayout.MaxSeatsPerOrder + 1).Select(number => $"A{number}").ToList();
            var request = new CreateCheckoutRequest(1, seats);

            var result = validator.Validate(request);

            var expected = $"An order can have at most {SeatLayout.MaxSeatsPerOrder} seats.";
            Assert.Contains(result.Errors, error => error.ErrorMessage == expected);
        }

        [Fact]
        public void RejectsTheSameSeatTwice()
        {
            var request = new CreateCheckoutRequest(1, ["A1", "A1"]);

            var result = validator.Validate(request);

            var expected = "Each seat can be chosen only once.";
            Assert.Contains(result.Errors, error => error.ErrorMessage == expected);
        }

        [Fact]
        public void RejectsASeatThatIsNotInTheHall()
        {
            var request = new CreateCheckoutRequest(1, ["Z99"]);

            var result = validator.Validate(request);

            var expected = "'Z99' is not a seat in this hall.";
            Assert.Contains(result.Errors, error => error.ErrorMessage == expected);
        }
    }
}
