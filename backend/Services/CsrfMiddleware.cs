namespace backend.Services
{
    public class CsrfMiddleware(RequestDelegate next, CsrfTokenService csrfTokenService)
    {
        public const string HeaderName = "X-CSRF-Token";

        // Called by other servers, not browsers, and protected by their own signature check.
        private static readonly PathString[] ExemptPaths = ["/api/v1/orders/stripe-webhook"];

        public async Task InvokeAsync(HttpContext context)
        {
            var isSafeMethod = IsSafeMethod(context.Request.Method);
            var isExemptPath = ExemptPaths.Contains(context.Request.Path);
            var hasMatchingCsrfToken = csrfTokenService.Matches(
                context.Request.Cookies[AuthCookies.CsrfToken],
                context.Request.Headers[HeaderName].ToString());

            if (!isSafeMethod && !isExemptPath && !hasMatchingCsrfToken)
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                await context.Response.WriteAsJsonAsync(new { code = "invalid_csrf_token" });
                return;
            }

            await next(context);
        }

        // Methods that must not change state, so they need no CSRF protection.
        private static bool IsSafeMethod(string method) => SafeMethods.Any(safeMethod => HttpMethods.Equals(safeMethod, method));

        private static readonly string[] SafeMethods = [HttpMethods.Get, HttpMethods.Head, HttpMethods.Options, HttpMethods.Trace];
    }
}
