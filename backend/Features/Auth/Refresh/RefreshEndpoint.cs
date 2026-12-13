using backend.Services;
using FastEndpoints;
using System.Diagnostics.CodeAnalysis;

namespace backend.Features.Auth.Refresh
{
    public class RefreshEndpoint(TokenService tokenService) : EndpointWithoutRequest
    {
        public override void Configure()
        {
            Post("/refresh");
            Group<AuthGroup>();
            AllowAnonymous();
        }

        public override async Task HandleAsync(CancellationToken ct)
        {
            var tokens = await tokenService.RefreshAsync(HttpContext.Request.Cookies[AuthCookies.RefreshToken], ct);

            if (!IsSessionRenewed(tokens))
            {
                AuthCookies.Clear(HttpContext);
                await Send.UnauthorizedAsync(ct);
                return;
            }

            AuthCookies.Append(HttpContext, tokens);
            await Send.NoContentAsync(ct);
        }

        // RefreshAsync returns new tokens only for a valid, unexpired refresh token of a user that still exists.
        private static bool IsSessionRenewed([NotNullWhen(true)] AuthTokens? tokens) => tokens.IsPresent();
    }
}
