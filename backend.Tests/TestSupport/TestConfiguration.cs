using backend.Services;
using Microsoft.Extensions.Configuration;

namespace backend.Tests.TestSupport
{
    /// <summary>Configuration with test signing keys, as the API reads them from .env.local.</summary>
    public static class TestConfiguration
    {
        public const string TokenSigningKey = "test-access-token-signing-key-0123456789";
        public const string RefreshTokenSigningKey = "test-refresh-token-signing-key-0123456789";
        public const string CsrfSigningKey = "test-csrf-signing-key-0123456789abcdef";

        public static IConfiguration Create(string csrfSigningKey = CsrfSigningKey) =>
            new ConfigurationBuilder()
                .AddInMemoryCollection(new Dictionary<string, string?>
                {
                    [SigningKey.TokenSigningKey.ToString()] = TokenSigningKey,
                    [SigningKey.RefreshTokenSigningKey.ToString()] = RefreshTokenSigningKey,
                    [SigningKey.CsrfSigningKey.ToString()] = csrfSigningKey,
                })
                .Build();
    }
}
