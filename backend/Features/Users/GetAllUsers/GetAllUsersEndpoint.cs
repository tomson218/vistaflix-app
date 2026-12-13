using backend.Domain;
using backend.Domain.Users;
using backend.Shared.Pagination;
using FastEndpoints;

namespace backend.Features.Users.GetAllUsers
{
    /// <summary>Returns one page of all users (admins only).</summary>
    public class GetAllUsersEndpoint(VistaFlixContext db) : Endpoint<GetAllUsersRequest, GetAllUsersResponse>
    {
        public override void Configure()
        {
            Get("");
            Group<UsersGroup>();
            Roles(nameof(UserRole.Admin));
        }

        public override async Task HandleAsync(GetAllUsersRequest req, CancellationToken ct)
        {
            var (users, pageInfo) = await db.Users
                .OrderBy(u => u.Id)
                .Select(u => new GetAllUsersResponse.UserDto(u.Id, u.FirstName, u.LastName, u.Email, u.PhoneNumber))
                .ToPageAsync(req, ct);

            await Send.OkAsync(new GetAllUsersResponse(users, pageInfo), ct);
        }
    }
}
