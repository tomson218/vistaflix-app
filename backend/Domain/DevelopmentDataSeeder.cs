using backend.Shared.Time;
using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Users;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace backend.Domain
{
    /// <summary>
    /// Fills a development database with an admin account, demo movies and a screening schedule for the coming days.
    /// Safe to run on every start: the admin is matched by e-mail, movies by title, and a day that already has
    /// screenings is left untouched, so existing data is never duplicated or changed.
    /// </summary>
    public static class DevelopmentDataSeeder
    {
        // A known login for trying the admin panel locally; this seeder never runs in production.
        public const string AdminEmail = "admin@vistaflix.local";
        public const string AdminPassword = "Admin123!";

        // The home page lets users pick a day from today up to two weeks ahead.
        private const int DaysToSchedule = 14;

        private static readonly Movie[] DemoMovies =
        [
            new()
            {
                Title = "Galactic Heist",
                OriginalTitle = "Galactic Heist",
                OriginalLanguage = "en",
                Overview = "A crew of rogue space outlaws attempt to steal the universe energy source.",
                Genres = [Genre.ACTION, Genre.SCI_FI, Genre.THRILLER],
                Popularity = 95,
                ReleaseDate = Utc(2025, 6, 15),
                VoteAverage = 8,
                VoteCount = 1420,
            },
            new()
            {
                Title = "Laughing Out Loud",
                OriginalTitle = "Laughing Out Loud",
                OriginalLanguage = "en",
                Overview = "Two rival comedians get accidentally locked in a comedy club overnight.",
                Genres = [Genre.COMEDY, Genre.ROMANCE],
                Popularity = 82,
                ReleaseDate = Utc(2024, 11, 20),
                VoteAverage = 7,
                VoteCount = 910,
            },
            new()
            {
                Title = "Shadows in the Attic",
                OriginalTitle = "Shadows in the Attic",
                OriginalLanguage = "en",
                Overview = "A family moves into an old Victorian home only to find a terrifying presence upstairs.",
                Genres = [Genre.HORROR, Genre.DRAMA, Genre.THRILLER],
                Adult = true,
                Popularity = 78,
                ReleaseDate = Utc(2025, 10, 31),
                VoteAverage = 6,
                VoteCount = 650,
            },
            new()
            {
                Title = "Chronicles of Tomorrow",
                OriginalTitle = "Chroniques de Demain",
                OriginalLanguage = "fr",
                Overview = "In a world where time stops for everyone except one scientist, he must save humanity.",
                Genres = [Genre.SCI_FI, Genre.DRAMA, Genre.ACTION],
                Popularity = 88,
                ReleaseDate = Utc(2026, 3, 10),
                VoteAverage = 9,
                VoteCount = 2300,
            },
            new()
            {
                Title = "Summer Breeze",
                OriginalTitle = "Brisa de Verano",
                OriginalLanguage = "es",
                Overview = "An unexpected romance blooms during a sun-soaked summer vacation along the coast.",
                Genres = [Genre.ROMANCE, Genre.COMEDY, Genre.DRAMA],
                Popularity = 65,
                ReleaseDate = Utc(2025, 7, 5),
                VoteAverage = 7,
                VoteCount = 430,
            },
            new()
            {
                Title = "The Last Lighthouse",
                OriginalTitle = "The Last Lighthouse",
                OriginalLanguage = "en",
                Overview = "A retired keeper returns to a storm-battered island where the light has started shining again on its own.",
                Genres = [Genre.DRAMA, Genre.THRILLER],
                Popularity = 71.4,
                ReleaseDate = Utc(2026, 9, 18),
                VoteAverage = 7.8,
                VoteCount = 864,
            },
            new()
            {
                Title = "Paper Moon Robots",
                OriginalTitle = "Paper Moon Robots",
                OriginalLanguage = "en",
                Overview = "Two origami robots fold themselves a rocket to find out what the moon is really made of.",
                Genres = [Genre.ANIMATION, Genre.COMEDY, Genre.SCI_FI],
                Popularity = 90.2,
                ReleaseDate = Utc(2026, 11, 6),
                VoteAverage = 8.4,
                VoteCount = 1735,
            },
            new()
            {
                Title = "Northbound",
                OriginalTitle = "Na Północ",
                OriginalLanguage = "pl",
                Overview = "A courier racing across a frozen border has one night to deliver a package everyone wants.",
                Genres = [Genre.ACTION, Genre.THRILLER],
                Popularity = 84.7,
                ReleaseDate = Utc(2026, 10, 23),
                VoteAverage = 7.3,
                VoteCount = 1102,
            },
            new()
            {
                Title = "Salt & Saffron",
                OriginalTitle = "Sale e Zafferano",
                OriginalLanguage = "it",
                Overview = "A burnt-out chef and a food critic with no sense of taste open a restaurant together.",
                Genres = [Genre.COMEDY, Genre.ROMANCE, Genre.DRAMA],
                Popularity = 58.9,
                ReleaseDate = Utc(2026, 8, 14),
                VoteAverage = 6.9,
                VoteCount = 377,
            },
            new()
            {
                Title = "Deep Signal",
                OriginalTitle = "Deep Signal",
                OriginalLanguage = "en",
                Overview = "The crew of a deep-sea station picks up a radio broadcast from a ship that sank fifty years ago.",
                Genres = [Genre.SCI_FI, Genre.HORROR],
                Popularity = 76.3,
                ReleaseDate = Utc(2026, 11, 27),
                VoteAverage = 7.1,
                VoteCount = 689,
            },
        ];

        // One day's schedule in local cinema time; prices are in grosze.
        private static readonly ScreeningSlot[] DailySlots =
        [
            new(new TimeOnly(13, 30), "Hall A", "Matinee", "A relaxed early-afternoon show at a lower price.", 2200),
            new(new TimeOnly(16, 0), "Hall B", "Afternoon Show", "Standard screening with Dolby 7.1 sound.", 2500),
            new(new TimeOnly(18, 0), "Hall IMAX", "IMAX Experience", "Giant screen and laser projection for the full picture.", 3800),
            new(new TimeOnly(19, 45), "Hall A", "Evening Premiere", "Prime-time screening in our main hall.", 2900),
            new(new TimeOnly(21, 30), "Hall C", "Late Night Show", "The last show of the day for night owls.", 2700),
        ];

        public static async Task SeedAsync(
            VistaFlixContext db, IPasswordHasher<User> passwordHasher, DateTime utcNow, CancellationToken cancellationToken = default)
        {
            await SeedAdminAsync(db, passwordHasher, cancellationToken);
            var movies = await SeedMoviesAsync(db, cancellationToken);
            await SeedScreeningsAsync(db, movies, utcNow, cancellationToken);
            await db.SaveChangesAsync(cancellationToken);
        }

        private static async Task SeedAdminAsync(
            VistaFlixContext db, IPasswordHasher<User> passwordHasher, CancellationToken cancellationToken)
        {
            var isAdminSeeded = await db.Users.AnyAsync(user => user.Email == AdminEmail, cancellationToken);
            if (isAdminSeeded)
                return;

            var admin = new User
            {
                FirstName = "Admin",
                LastName = "VistaFlix",
                Email = AdminEmail,
                PhoneNumber = "000000000",
                Role = UserRole.Admin,
            };
            admin.PasswordHash = passwordHasher.HashPassword(admin, AdminPassword);
            db.Users.Add(admin);
        }

        private static async Task<List<Movie>> SeedMoviesAsync(VistaFlixContext db, CancellationToken cancellationToken)
        {
            var existingMovies = await db.Movies.ToListAsync(cancellationToken);
            var existingTitles = existingMovies.Select(movie => movie.Title).ToHashSet(StringComparer.OrdinalIgnoreCase);

            var newMovies = DemoMovies
                .Where(demo => !existingTitles.Contains(demo.Title))
                .Select(demo => new Movie
                {
                    Title = demo.Title,
                    OriginalTitle = demo.OriginalTitle,
                    OriginalLanguage = demo.OriginalLanguage,
                    Overview = demo.Overview,
                    Genres = [.. demo.Genres],
                    Adult = demo.Adult,
                    Popularity = demo.Popularity,
                    ReleaseDate = demo.ReleaseDate,
                    VoteAverage = demo.VoteAverage,
                    VoteCount = demo.VoteCount,
                    MediaType = "movie",
                    // No artwork for demo movies: the frontend shows its placeholder image.
                    PosterPath = string.Empty,
                    BackdropPath = string.Empty,
                })
                .ToList();

            db.Movies.AddRange(newMovies);
            return [.. existingMovies, .. newMovies];
        }

        private static async Task SeedScreeningsAsync(
            VistaFlixContext db, List<Movie> movies, DateTime utcNow, CancellationToken cancellationToken)
        {
            var hasMovies = movies.Count > 0;

            if (!hasMovies)
                return;

            var timeZone = CinemaTime.TimeZone;
            var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(utcNow, timeZone));
            var rangeStart = ToUtc(today, TimeOnly.MinValue, timeZone);
            var rangeEnd = ToUtc(today.AddDays(DaysToSchedule), TimeOnly.MinValue, timeZone);

            var scheduledDays = (await db.MovieScreenings
                    .Where(screening => screening.ScreeningDateTime >= rangeStart)
                    .Where(screening => screening.ScreeningDateTime < rangeEnd)
                    .Select(screening => screening.ScreeningDateTime)
                    .ToListAsync(cancellationToken))
                .Select(dateTime => DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(dateTime, timeZone)))
                .ToHashSet();

            for (var dayOffset = 0; dayOffset < DaysToSchedule; dayOffset++)
            {
                var day = today.AddDays(dayOffset);
                var isDayScheduled = scheduledDays.Contains(day);
                if (isDayScheduled)
                    continue;

                for (var slotIndex = 0; slotIndex < DailySlots.Length; slotIndex++)
                {
                    var slot = DailySlots[slotIndex];
                    // Rotate movies by date so each day shows a different line-up.
                    var movie = movies[(day.DayNumber + slotIndex) % movies.Count];

                    db.MovieScreenings.Add(new MovieScreening
                    {
                        // Set the navigation explicitly: its default is a new, empty Movie that EF would insert.
                        Movie = movie,
                        Name = slot.Name,
                        Description = slot.Description,
                        CinemaHall = slot.CinemaHall,
                        ScreeningDateTime = ToUtc(day, slot.StartTime, timeZone),
                        TicketPrice = slot.TicketPrice,
                    });
                }
            }
        }

        private static DateTime ToUtc(DateOnly day, TimeOnly time, TimeZoneInfo timeZone) =>
            TimeZoneInfo.ConvertTimeToUtc(day.ToDateTime(time, DateTimeKind.Unspecified), timeZone);

        private static DateTime Utc(int year, int month, int day) => new(year, month, day, 0, 0, 0, DateTimeKind.Utc);

        private sealed record ScreeningSlot(
            TimeOnly StartTime, string CinemaHall, string Name, string Description, int TicketPrice);
    }
}
