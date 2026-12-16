using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.TicketDocuments;
using backend.Domain.Tickets;
using backend.Domain.Users;
using backend.Domain.Orders;
using Microsoft.EntityFrameworkCore;

namespace backend.Domain
{
    public class VistaFlixContext(DbContextOptions<VistaFlixContext> options) : DbContext(options)
    {
        public DbSet<Movie> Movies { get; set; }
        public DbSet<MovieScreening> MovieScreenings { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<Ticket> Tickets { get; set; }
        public DbSet<TicketDocument> TicketDocuments { get; set; }
        public DbSet<User> Users { get; set; }

        protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
        {
            // Store every enum by its name (e.g. "COMEDY") instead of its number.
            configurationBuilder.Properties<Enum>().HaveConversion<string>();
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(u => u.GoogleSubject)
                .IsUnique();

            modelBuilder.Entity<User>()
                .Property(u => u.Role)
                .HasDefaultValue(UserRole.User);

            // Enum collections aren't covered by the convention above, so configure the elements explicitly.
            modelBuilder.Entity<Movie>()
                .PrimitiveCollection(m => m.Genres)
                .ElementType()
                .HasConversion<string>();

            modelBuilder.Entity<MovieScreening>()
                .ToTable(t => t.HasCheckConstraint("CK_MovieScreenings_TicketPrice", "\"TicketPrice\" >= 0"));

            // One ticket per seat per screening: two people can't buy (or hold) the same seat.
            modelBuilder.Entity<Ticket>()
                .HasIndex(t => new { t.MovieScreeningId, t.Seating })
                .IsUnique();

            modelBuilder.Entity<Order>()
                .HasIndex(o => o.StripeCheckoutSessionId)
                .IsUnique();

            // Finds pending orders whose seat hold has run out.
            modelBuilder.Entity<Order>()
                .HasIndex(o => new { o.Status, o.ExpiresAt });

            // One tickets PDF per order, deleted with it.
            modelBuilder.Entity<TicketDocument>()
                .HasOne(d => d.Order)
                .WithOne()
                .HasForeignKey<TicketDocument>(d => d.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Movie>()
                .ToTable(t =>
                {
                    t.HasCheckConstraint("CK_Movies_Popularity", "\"Popularity\" >= 0");
                    t.HasCheckConstraint("CK_Movies_VoteAverage", "\"VoteAverage\" BETWEEN 0 AND 10");
                    t.HasCheckConstraint("CK_Movies_VoteCount", "\"VoteCount\" >= 0");
                });
        }
    }
}
