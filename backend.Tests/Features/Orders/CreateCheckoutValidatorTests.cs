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
            var result = validator.Validate(new CreateCheckoutRequest(1, ["D6", "D7"]));

            Assert.True(result.IsValid);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-1)]
        public void RejectsAScreeningIdBelowOne(int movieScreeningId)
        {
            var result = validator.Validate(new CreateCheckoutRequest(movieScreeningId, ["A1"]));

            Assert.Contains(result.Errors, e => e.PropertyName == nameof(CreateCheckoutRequest.MovieScreeningId));
        }

        [Fact]
        public void RejectsAnOrderWithoutSeats()
        {
            var result = validator.Validate(new CreateCheckoutRequest(1, []));

            Assert.False(result.IsValid);
        }

        [Fact]
        public void RejectsMoreSeatsThanTheLimit()
        {
            var seats = Enumerable.Range(1, SeatLayout.MaxSeatsPerOrder + 1).Select(number => $"A{number}").ToList();

            var result = validator.Validate(new CreateCheckoutRequest(1, seats));

            Assert.Contains(result.Errors, e => e.ErrorMessage.Contains("at most"));
        }

        [Fact]
        public void RejectsTheSameSeatTwice()
        {
            var result = validator.Validate(new CreateCheckoutRequest(1, ["A1", "A1"]));

            Assert.Contains(result.Errors, e => e.ErrorMessage == "Each seat can be chosen only once.");
        }

        [Fact]
        public void RejectsASeatThatIsNotInTheHall()
        {
            var result = validator.Validate(new CreateCheckoutRequest(1, ["Z99"]));

            Assert.Contains(result.Errors, e => e.ErrorMessage == "'Z99' is not a seat in this hall.");
        }
    }
}
