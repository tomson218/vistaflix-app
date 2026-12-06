using backend.Services;

namespace backend.Tests.Services
{
    public class NullCheckExtensionsTests
    {
        [Fact]
        public void IsPresentAndIsMissing_TellNullFromAValue()
        {
            object? missing = null;
            object present = new();

            Assert.True(missing.IsMissing());
            Assert.False(missing.IsPresent());
            Assert.True(present.IsPresent());
            Assert.False(present.IsMissing());
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        [InlineData("\t\n")]
        public void IsBlank_IsTrueForNullEmptyOrWhitespace(string? value)
        {
            Assert.True(value.IsBlank());
        }

        [Fact]
        public void IsBlank_IsFalseForText()
        {
            Assert.False(" x ".IsBlank());
        }
    }
}
