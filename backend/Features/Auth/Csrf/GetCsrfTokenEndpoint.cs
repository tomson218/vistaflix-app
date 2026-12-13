using backend.Services;
using FastEndpoints;
using System.Diagnostics.CodeAnalysis;

namespace backend.Features.Auth.Csrf
{
    public class GetCsrfTokenEndpoint(CsrfTokenService csrfTokenService) : EndpointWithoutRequest<CsrfTokenResponse>
    {
        public override void Configure()
        {
            Get("/csrf");
            Group<AuthGroup>();
            AllowAnonymous();
        }

        public override async Task HandleAsync(CancellationToken ct)
        {
            var token = HttpContext.Request.Cookies[AuthCookies.CsrfToken];

            if (!CanReuseToken(token))
            {
                token = csrfTokenService.Create();
                AuthCookies.AppendCsrfToken(HttpContext, token);
            }

            HttpContext.Response.Headers.CacheControl = "no-store";
            await Send.OkAsync(new CsrfTokenResponse(token), ct);
        }

        // The browser's current token stays in use as long as this server signed it.
        private bool CanReuseToken([NotNullWhen(true)] string? token) => csrfTokenService.IsAuthentic(token);
    }
}
