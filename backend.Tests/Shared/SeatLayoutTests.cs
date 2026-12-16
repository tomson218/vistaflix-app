using backend.Shared.Seating;

namespace backend.Tests.Shared
{
    public class SeatLayoutTests
    {
        [Theory]
        [InlineData("A1")]
        [InlineData("D6")]
        [InlineData("H12")]
        public void IsValidSeat_AcceptsSeatsInTheHall(string label)
        {
            var result = SeatLayout.IsValidSeat(label);

            Assert.True(result);
        }

        [Theory]
        [InlineData("I1")]   // row after H
        [InlineData("A0")]   // before the first seat
        [InlineData("A13")]  // after the last seat
        [InlineData("a1")]   // lower-case row
        [InlineData("A")]    // no seat number
        [InlineData("A100")] // three digits
        [InlineData("1A")]
        [InlineData(" A1")]
        [InlineData("")]
        public void IsValidSeat_RejectsAnythingElse(string label)
        {
            var result = SeatLayout.IsValidSeat(label);

            Assert.False(result);
        }

        [Fact]
        public void Sort_OrdersByRowThenBySeatNumber()
        {
            var result = SeatLayout.Sort(["D10", "B3", "D6", "A12"]);

            List<string> expected = ["A12", "B3", "D6", "D10"];
            Assert.Equal(expected, result);
        }
    }
}
