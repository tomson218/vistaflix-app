using backend.Domain;
using backend.Domain.Users;
using backend.Services;
using FastEndpoints;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace backend.Features.Auth.Register
{
    public class RegisterEndpoint(VistaFlixContext db, TokenService tokenService, IPasswordHasher<User> passwordHasher)
        : Endpoint<RegisterRequest, AuthUserResponse>
    {
        public override void Configure()
        {
            Post("/register");
            Group<AuthGroup>();
            AllowAnonymous();
        }

        public override async Task HandleAsync(RegisterRequest req, CancellationToken ct)
        {
            var email = req.Email.Trim().ToLowerInvariant();

            var isEmailTaken = await db.Users.AnyAsync(u => u.Email == email, ct);

            if (isEmailTaken)
            {
                await SendEmailTakenAsync(ct);
                return;
            }

            var user = new User
            {
                FirstName = req.FirstName.Trim(),
                LastName = req.LastName.Trim(),
                Email = email,
                PhoneNumber = req.PhoneNumber.Trim()
            };
            user.PasswordHash = passwordHasher.HashPassword(user, req.Password);

            db.Users.Add(user);

            try
            {
                await db.SaveChangesAsync(ct);
            }
            catch (DbUpdateException ex) when (IsUniqueViolation(ex))
            {
                await SendEmailTakenAsync(ct);
                return;
            }

            var tokens = tokenService.Issue(user.Id, user.Role);
            AuthCookies.Append(HttpContext, tokens);

            await Send.ResponseAsync(AuthUserResponse.From(user), StatusCodes.Status201Created, ct);
        }

        // Another request registered the same e-mail between the check above and the insert.
        private static bool IsUniqueViolation(DbUpdateException exception) =>
            exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation };

        private Task SendEmailTakenAsync(CancellationToken ct)
        {
            AddError(x => x.Email, "An account with this e-mail address already exists.");
            return Send.ErrorsAsync(StatusCodes.Status409Conflict, ct);
        }
    }
}
