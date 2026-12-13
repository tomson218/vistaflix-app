using backend.Domain;
using backend.Domain.Users;
using backend.Services;
using System.Diagnostics.CodeAnalysis;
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

            if (!IsGoogleSignInConfigured(clientId))
            {
                AddError("Google sign-in is not configured on the server.");
                await Send.ErrorsAsync(StatusCodes.Status503ServiceUnavailable, ct);
                return;
            }

            var payload = await ValidateIdTokenAsync(req.IdToken, clientId);

            if (!IsValidToken(payload) || !HasVerifiedEmail(payload))
            {
                await Send.UnauthorizedAsync(ct);
                return;
            }

            var user = await FindOrCreateUserAsync(payload, ct);

            var tokens = tokenService.Issue(user.Id, user.Role);
            AuthCookies.Append(HttpContext, tokens);

            await Send.OkAsync(AuthUserResponse.From(user), ct);
        }

        // Google sign-in needs the app's Google client id in the configuration.
        private static bool IsGoogleSignInConfigured([NotNullWhen(true)] string? clientId) => !clientId.IsBlank();

        // True when the Google id or the e-mail lookup found an account.
        private static bool IsExistingUser([NotNullWhen(true)] User? user) => user.IsPresent();

        private static bool IsLinkedToGoogle(User user) => user.GoogleSubject.IsPresent();

        // ValidateIdTokenAsync returns a payload only when Google accepts the token.
        private static bool IsValidToken([NotNullWhen(true)] GoogleJsonWebSignature.Payload? payload) => payload.IsPresent();

        // Only a verified address may sign in or be linked to an existing account.
        private static bool HasVerifiedEmail(GoogleJsonWebSignature.Payload payload) => payload.EmailVerified;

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

            // A returning Google user first; otherwise an existing account with the same e-mail.
            var user = await FindByGoogleSubjectAsync(payload.Subject, ct)
                ?? await FindByEmailAsync(email, ct);

            if (!IsExistingUser(user))
            {
                user = new User
                {
                    FirstName = FirstNameOf(payload),
                    LastName = LastNameOf(payload),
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

        // Google may leave out the split name: fall back to the full name, then to an empty one.
        private static string FirstNameOf(GoogleJsonWebSignature.Payload payload) =>
            payload.GivenName ?? payload.Name ?? string.Empty;

        private static string LastNameOf(GoogleJsonWebSignature.Payload payload) =>
            payload.FamilyName ?? string.Empty;

        private Task<User?> FindByGoogleSubjectAsync(string googleSubject, CancellationToken ct) =>
            db.Users.SingleOrDefaultAsync(u => u.GoogleSubject == googleSubject, ct);

        private Task<User?> FindByEmailAsync(string email, CancellationToken ct) =>
            db.Users.SingleOrDefaultAsync(u => u.Email == email, ct);
    }
}
