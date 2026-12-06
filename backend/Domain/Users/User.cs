using backend.Domain.Orders;

namespace backend.Domain.Users
{
    public class User
    {
        public int Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        /// <summary>Google account id ("sub" claim); null for users who never signed in with Google.</summary>
        public string? GoogleSubject { get; set; }
        public UserRole Role { get; set; } = UserRole.User;
        public List<Order> Orders = new();
    }
}
