namespace backend.Features.Users.GetUser
{
    public record GetUserResponse(int Id, string FirstName, string LastName, string Email, string PhoneNumber);
}
