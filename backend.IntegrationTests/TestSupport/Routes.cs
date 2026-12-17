namespace backend.IntegrationTests.TestSupport
{
    /// <summary>The API routes the tests call, in one place.</summary>
    public static class Routes
    {
        public const string Register = "/api/v1/auth/register";
        public const string Login = "/api/v1/auth/login";
        public const string Logout = "/api/v1/auth/logout";
        public const string Refresh = "/api/v1/auth/refresh";
        public const string Google = "/api/v1/auth/google";
        public const string Me = "/api/v1/auth/me";
        public const string Movies = "/api/v1/movies";
        public const string Screenings = "/api/v1/movieScreenings";
        public const string Orders = "/api/v1/orders";
        public const string Checkout = "/api/v1/orders/checkout";
        public const string StripeWebhook = "/api/v1/orders/stripe-webhook";
        public const string Tickets = "/api/v1/tickets";
        public const string Users = "/api/v1/users";

        public static string Movie(int id) => $"{Movies}/{id}";

        public static string Screening(int id) => $"{Screenings}/{id}";

        public static string ScreeningSeats(int id) => $"{Screening(id)}/seats";

        public static string Order(int id) => $"{Orders}/{id}";

        public static string TicketsPdf(int orderId) => $"{Order(orderId)}/tickets-pdf";

        public static string ConfirmPayment(int orderId) => $"{Order(orderId)}/payment/confirm";

        public static string CancelPayment(int orderId) => $"{Order(orderId)}/payment/cancel";

        public static string UserOrders(int userId) => $"{Orders}/users/{userId}";

        public static string Ticket(int id) => $"{Tickets}/{id}";

        public static string UserTickets(int userId) => $"{Tickets}/users/{userId}";

        public static string User(int id) => $"{Users}/{id}";
    }
}
