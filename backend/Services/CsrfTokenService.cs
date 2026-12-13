using System.Diagnostics.CodeAnalysis;
using System.Security.Cryptography;
using System.Text;

namespace backend.Services
{
    public class CsrfTokenService(IConfiguration config)
    {
        private readonly byte[] signingKey = Encoding.UTF8.GetBytes(config.GetSigningKey(SigningKey.CsrfSigningKey)!);

        public string Create()
        {
            var value = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
            return $"{value}.{Sign(value)}";
        }

        public bool IsAuthentic([NotNullWhen(true)] string? token)
        {
            // A token is "value.signature".
            var parts = token?.Split('.');
            var hasValueAndSignature = parts is { Length: 2 };

            if (!hasValueAndSignature)
                return false;

            var isSignatureValid = FixedTimeEquals(parts![1], Sign(parts[0]));

            return isSignatureValid;
        }

        public bool Matches(string? cookieToken, string? headerToken)
        {
            if (!IsAuthentic(cookieToken) || headerToken.IsMissing())
                return false;

            var areTokensEqual = FixedTimeEquals(cookieToken!, headerToken);

            return areTokensEqual;
        }

        private string Sign(string value) =>
            Convert.ToHexString(HMACSHA256.HashData(signingKey, Encoding.UTF8.GetBytes(value)));

        private static bool FixedTimeEquals(string left, string right) =>
            CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(left), Encoding.UTF8.GetBytes(right));
    }
}
