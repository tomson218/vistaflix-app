using backend.Services;

namespace backend.Tests.Services
{
    public class NullCheckExtensionsTests
    {
        [Fact]
        public void IsMissing_IsTrueForNull()
        {
            object? value = null;

            var result = value.IsMissing();

            Assert.True(result);
        }

        [Fact]
        public void IsPresent_IsTrueForAValue()
        {
            var value = new object();

            var result = value.IsPresent();

            Assert.True(result);
        }

        [Theory]
        [InlineData(null, true)]
        [InlineData("", true)]
        [InlineData("   ", true)]
        [InlineData("\t\n", true)]
        [InlineData(" x ", false)]
        public void IsBlank_IsTrueForNullEmptyOrWhitespace(string? value, bool expected)
        {
            var result = value.IsBlank();

            Assert.Equal(expected, result);
        }
    }
}
