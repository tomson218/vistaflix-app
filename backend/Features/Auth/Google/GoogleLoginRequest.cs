namespace backend.Features.Auth.Google
{
    /// <param name="IdToken">The ID token ("credential") returned by Google Identity Services in the browser.</param>
    public record GoogleLoginRequest(string IdToken);
}
