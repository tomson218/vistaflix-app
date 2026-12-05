using backend.Domain;
using backend.Domain.Users;
using backend.Services;
using FastEndpoints;
using Google.Apis.Auth;
using Microsoft.EntityFrameworkCore;

namespace backend.Features.Auth.Google
{
    /// <summary>
    /// Signs a user in with a Google ID token. Finds the user by Google account id, then by verified e-mail
    /// (linking the Google account to an existing user), and otherwise creates a new user without a password.
    /// </summary>
    public class GoogleLoginEndpoint(VistaFlixContext db, TokenService tokenService, IConfiguration config)
        : Endpoint<GoogleLoginRequest, AuthUserResponse>
    {
        public override void Configure()
        {
            Post("/google");
            Group<AuthGroup>();
            AllowAnonymous();
        }

        public override async Task HandleAsync(GoogleLoginRequest req, CancellationToken ct)
        {
            var clientId = config["GoogleClientId"];

            if (clientId.IsBlank())
            {
                AddError("Google sign-in is not configured on the server.");
                await Send.ErrorsAsync(StatusCodes.Status503ServiceUnavailable, ct);
                return;
            }

            var payload = await ValidateIdTokenAsync(req.IdToken, clientId);

            var isEmailVerified = payload?.EmailVerified == true;

            if (payload.IsMissing() || !isEmailVerified)
            {
                await Send.UnauthorizedAsync(ct);
                return;
            }

            var user = await FindOrCreateUserAsync(payload, ct);

            var tokens = tokenService.Issue(user.Id, user.Role);
            AuthCookies.Append(HttpContext, tokens);

            await Send.OkAsync(AuthUserResponse.From(user), ct);
        }

        private static bool IsLinkedToGoogle(User user) => user.GoogleSubject.IsPresent();

        private static async Task<GoogleJsonWebSignature.Payload?> ValidateIdTokenAsync(string idToken, string clientId)
        {
            try
            {
                // Checks the signature, expiry, issuer and that the token was issued for this app.
                return await GoogleJsonWebSignature.ValidateAsync(
                    idToken,
                    new GoogleJsonWebSignature.ValidationSettings { Audience = [clientId] });
            }
            catch (InvalidJwtException)
            {
                return null;
            }
        }

        private async Task<User> FindOrCreateUserAsync(GoogleJsonWebSignature.Payload payload, CancellationToken ct)
        {
            var email = payload.Email.Trim().ToLowerInvariant();

            var user = await db.Users.SingleOrDefaultAsync(u => u.GoogleSubject == payload.Subject, ct)
                ?? await db.Users.SingleOrDefaultAsync(u => u.Email == email, ct);

            if (user.IsMissing())
            {
                user = new User
                {
                    FirstName = payload.GivenName ?? payload.Name ?? string.Empty,
                    LastName = payload.FamilyName ?? string.Empty,
                    Email = email,
                    // Google-only accounts have no password, so password login always fails for them.
                    PasswordHash = string.Empty,
                    GoogleSubject = payload.Subject,
                };
                db.Users.Add(user);
            }
            else if (!IsLinkedToGoogle(user))
            {
                // Google has verified the e-mail address, so it is safe to link it to the existing account.
                user.GoogleSubject = payload.Subject;
            }

            await db.SaveChangesAsync(ct);
            return user;
        }
    }
}
