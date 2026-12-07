using backend.Shared.Time;

namespace backend.Tests.Shared
{
    public class UtcDateTimeTests
    {
        [Fact]
        public void From_KeepsAUtcValue()
        {
            var dateTime = new DateTime(2026, 12, 24, 18, 0, 0, DateTimeKind.Utc);

            var result = UtcDateTime.From(dateTime);

            var expected = dateTime;
            Assert.Equal(expected, result);
        }

        [Fact]
        public void From_TakesAValueWithoutAZoneAsUtc()
        {
            var dateTime = new DateTime(2026, 12, 24, 0, 0, 0, DateTimeKind.Unspecified);

            var result = UtcDateTime.From(dateTime);

            var expected = new DateTime(2026, 12, 24, 0, 0, 0, DateTimeKind.Utc);
            Assert.Equal(expected, result);
            Assert.Equal(expected.Kind, result.Kind);
        }

        [Fact]
        public void From_ConvertsALocalValueToUtc()
        {
            var dateTime = new DateTime(2026, 12, 24, 18, 0, 0, DateTimeKind.Local);

            var result = UtcDateTime.From(dateTime);

            var expected = dateTime.ToUniversalTime();
            Assert.Equal(expected, result);
        }
    }
}
