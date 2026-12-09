namespace backend.IntegrationTests.TestSupport
{
    /// <summary>The API routes the tests call, in one place.</summary>
    public static class Routes
    {
        public const string Register = "/api/v1/auth/register";
        public const string Login = "/api/v1/auth/login";
        public const string Logout = "/api/v1/auth/logout";
        public const string Me = "/api/v1/auth/me";
        public const string Movies = "/api/v1/movies";
        public const string Checkout = "/api/v1/orders/checkout";

        public static string Movie(int id) => $"{Movies}/{id}";

        public static string Screening(int id) => $"/api/v1/movieScreenings/{id}";

        public static string ScreeningSeats(int id) => $"{Screening(id)}/seats";

        public static string UserOrders(int userId) => $"/api/v1/orders/users/{userId}";
    }
}
