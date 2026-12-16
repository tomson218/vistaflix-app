using System.Globalization;
using System.Net;
using backend.Domain.MovieScreenings;
using backend.Domain.Orders;
using backend.Domain.Users;
using backend.Services.Payments;

namespace backend.Services.Email
{
    /// <summary>The e-mail a customer gets once an order is paid: what, when, where, which seats, and a link to the tickets.</summary>
    public static class PurchaseConfirmationEmail
    {
        // Prices as the app shows them, e.g. "58,00 zł" with a no-break space. Built by hand, because the space .NET
        // puts before "zł" depends on the operating system (a plain one on Windows, a no-break one on Linux).
        private static readonly CultureInfo PriceCulture = CultureInfo.GetCultureInfo("pl-PL");
        private const string ZlotySuffix = "\u00a0zł";

        public static string Subject(MovieScreening screening) => $"Your tickets for {screening.Movie.Title}";

        /// <summary>The frontend page with the order's tickets (frontend/src/shared/constants/routes.ts).</summary>
        public static string TicketsUrl(Order order, string frontendBaseUrl) =>
            $"{frontendBaseUrl.TrimEnd('/')}/tickets?order={order.Id}";

        /// <summary>"58,00 zł" for 5800 grosze.</summary>
        public static string FormatPrice(int amountInGrosze) => (amountInGrosze / 100m).ToString("0.00", PriceCulture) + ZlotySuffix;

        /// <param name="seats">The order's seats, e.g. ["D6", "D7"], in the order to list them.</param>
        public static EmailMessage Compose(Order order, User user, MovieScreening screening, IReadOnlyList<string> seats, string frontendBaseUrl)
        {
            var title = CheckoutLineItem.Name(screening);
            var details = CheckoutLineItem.Description(screening, seats);
            var total = FormatPrice(order.TotalAmount);
            var ticketsUrl = TicketsUrl(order, frontendBaseUrl);
            var greeting = Greeting(user);

            var textBody = $"""
                {greeting}

                Thank you for your purchase. Order #{order.Id} is paid.

                {title}
                {details}
                Total: {total}

                Your tickets: {ticketsUrl}

                Enjoy the show!
                VistaFlix
                """;

            // Film, screening and user names are typed in by people, so they are encoded before going into HTML.
            var htmlBody = $"""
                <!DOCTYPE html>
                <html lang="en">
                <body style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.5;">
                  <p>{Html(greeting)}</p>
                  <p>Thank you for your purchase. Order #{order.Id} is paid.</p>
                  <h2 style="margin-bottom: 4px;">{Html(title)}</h2>
                  <p style="margin-top: 0;">{Html(details)}</p>
                  <p><strong>Total: {Html(total)}</strong></p>
                  <p><a href="{Html(ticketsUrl)}">View your tickets</a></p>
                  <p>Enjoy the show!<br>VistaFlix</p>
                </body>
                </html>
                """;

            return new EmailMessage(user.Email, FullName(user), Subject(screening), htmlBody, textBody);
        }

        // Google accounts may come without a first name.
        private static string Greeting(User user) => user.FirstName.IsBlank() ? "Hello," : $"Hello {user.FirstName},";

        private static string FullName(User user) => $"{user.FirstName} {user.LastName}".Trim();

        private static string Html(string text) => WebUtility.HtmlEncode(text);
    }
}
