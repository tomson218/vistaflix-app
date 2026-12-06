namespace backend.Services
{
    /// <summary>
    /// The secrets that sign tokens. Each member's name is its configuration key (e.g. TokenSigningKey in .env.local,
    /// docker-compose and CI), so renaming a member renames the setting.
    /// </summary>
    public enum SigningKey
    {
        /// <summary>Signs access tokens (JWT).</summary>
        TokenSigningKey,

        /// <summary>Signs refresh tokens; separate, so a refresh token is never accepted as an access token.</summary>
        RefreshTokenSigningKey,

        /// <summary>Signs CSRF tokens.</summary>
        CsrfSigningKey,
    }

    public static class SigningKeyConfiguration
    {
        /// <summary>The configured secret for <paramref name="key"/>, or null when it isn't set.</summary>
        public static string? GetSigningKey(this IConfiguration config, SigningKey key) => config[key.ToString()];
    }
}
