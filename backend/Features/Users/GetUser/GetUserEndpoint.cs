using backend.Domain;
using backend.Services;
using FastEndpoints;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics.CodeAnalysis;
using backend.Domain.Users;

namespace backend.Features.Users.GetUser
{
    public class GetUserEndpoint(VistaFlixContext db) : Endpoint<GetUserRequest, GetUserResponse>
    {
        public override void Configure()
        {
            Get("/{Id}");
            Group<UsersGroup>();
        }

        public override async Task HandleAsync(GetUserRequest req, CancellationToken ct)
        {
            if (!CanAccessUser(req.Id))
            {
                await Send.ForbiddenAsync(ct);
                return;
            }

            var user = await db.Users.FindAsync(req.Id);

            if (!AccountExists(user))
            {
                await Send.NotFoundAsync(ct);
                return;
            }

            await Send.OkAsync(new GetUserResponse(user.Id,  user.FirstName, user.LastName, user.Email, user.PhoneNumber), ct);
        }

        // Users see only their own details; admins see everyone's.
        private bool CanAccessUser(int userId) => User.CanAccessDataOf(userId);

        private static bool AccountExists([NotNullWhen(true)] User? user) => user.IsPresent();
    }
}
