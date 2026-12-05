using backend.Shared.Pagination;

namespace backend.Features.Users.GetAllUsers
{
    public record GetAllUsersResponse(List<GetAllUsersResponse.UserDto> Items, PageInfo PageInfo)
    {
        public record UserDto(int Id, string FirstName, string LastName, string Email, string PhoneNumber);
    }
}
