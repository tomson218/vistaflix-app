namespace backend.Services
{
    public class CsrfMiddleware(RequestDelegate next, CsrfTokenService csrfTokenService)
    {
        public const string HeaderName = "X-CSRF-Token";

        public async Task InvokeAsync(HttpContext context)
        {
            var isSafeMethod = IsSafeMethod(context.Request.Method);
            var hasMatchingCsrfToken = csrfTokenService.Matches(
                context.Request.Cookies[AuthCookies.CsrfToken],
                context.Request.Headers[HeaderName].ToString());

            if (!isSafeMethod && !hasMatchingCsrfToken)
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                await context.Response.WriteAsJsonAsync(new { code = "invalid_csrf_token" });
                return;
            }

            await next(context);
        }

        // Methods that must not change state, so they need no CSRF protection.
        private static bool IsSafeMethod(string method) =>
            HttpMethods.IsGet(method) || HttpMethods.IsHead(method)
            || HttpMethods.IsOptions(method) || HttpMethods.IsTrace(method);
    }
}
