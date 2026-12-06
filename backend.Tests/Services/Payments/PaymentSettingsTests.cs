using backend.Services.Payments;

namespace backend.Tests.Services.Payments
{
    public class PaymentSettingsTests
    {
        [Theory]
        [InlineData(null, false)]
        [InlineData("", false)]
        [InlineData("  ", false)]
        [InlineData("sk_test_123", true)]
        public void IsConfigured_NeedsASecretKey(string? secretKey, bool expected)
        {
            var settings = new PaymentSettings { SecretKey = secretKey };

            Assert.Equal(expected, settings.IsConfigured);
        }
    }
}
