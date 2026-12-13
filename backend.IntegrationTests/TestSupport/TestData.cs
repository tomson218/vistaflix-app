using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Orders;
using backend.Domain.Tickets;
using backend.Domain.Users;
using Microsoft.AspNetCore.Identity;

namespace backend.IntegrationTests.TestSupport
{
    /// <summary>Valid entities to arrange a test with; save them with <see cref="ApiFactory.SeedAsync"/>.</summary>
    public static class TestData
    {
        public const string Password = "Secret123!";
        public const int TicketPrice = 2500;

        private static readonly PasswordHasher<User> PasswordHasher = new();

        // Npgsql stores only UTC times in "timestamp with time zone" columns.
        public static readonly DateTime ReleaseDate = new(2026, 10, 23, 0, 0, 0, DateTimeKind.Utc);

        public static User User(string email, UserRole role = UserRole.User) => new()
        {
            FirstName = "John",
            LastName = "Smith",
            Email = email,
            PhoneNumber = "+44 7700 900123",
            Role = role,
            PasswordHash = PasswordHasher.HashPassword(new User(), Password),
        };

        public static Movie Movie(string title = "Northbound") => new()
        {
            Title = title,
            OriginalTitle = title,
            OriginalLanguage = "en",
            Overview = "A courier races across a frozen border.",
            Genres = [Genre.ACTION, Genre.THRILLER],
            ReleaseDate = ReleaseDate,
        };

        /// <summary>A screening starting a day from now, so it can still be booked.</summary>
        public static MovieScreening Screening(Movie movie) => new()
        {
            Movie = movie,
            Name = $"{movie.Title}, evening",
            Description = "Original version with subtitles.",
            CinemaHall = "Hall 1",
            ScreeningDateTime = DateTime.UtcNow.AddDays(1),
            TicketPrice = TicketPrice,
        };

        /// <summary>An order with one ticket per seat. A pending order holds its seats until <paramref name="expiresAt"/>.</summary>
        public static Order Order(User user, MovieScreening screening, OrderStatus status, DateTime? expiresAt, params string[] seats) => new()
        {
            User = user,
            CreatedAt = DateTime.UtcNow,
            Status = status,
            ExpiresAt = expiresAt,
            TotalAmount = seats.Length * screening.TicketPrice,
            Tickets = seats
                .Select(seat => new Ticket { MovieScreening = screening, Seating = seat, Amount = screening.TicketPrice })
                .ToList(),
        };

        public static Order PaidOrder(User user, MovieScreening screening, params string[] seats) =>
            Order(user, screening, OrderStatus.Paid, expiresAt: null, seats);
    }
}
