namespace backend.Features.Auth.Register
{
    public record RegisterRequest(string FirstName, string LastName, string Email, string Password, string PhoneNumber);
}
