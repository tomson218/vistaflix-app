using backend.Domain;
using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Tickets;
using backend.Domain.Users;
using backend.Features.MovieScreenings.DeleteMovieScreening;
using backend.Tests.TestSupport;
using FastEndpoints;
using Microsoft.AspNetCore.Http;
using Order = backend.Domain.Orders.Order;

namespace backend.Tests.Features.MovieScreenings
{
    public class DeleteMovieScreeningEndpointTests
    {
        private static MovieScreening AddScreening(VistaFlixContext db)
        {
            var screening = new MovieScreening { Movie = new Movie { Title = "Deep Signal" }, Name = "Matinee", CinemaHall = "Hall A" };
            db.MovieScreenings.Add(screening);
            db.SaveChanges();
            return screening;
        }

        [Fact]
        public async Task DeletesAScreeningWithoutTickets()
        {
            await using var db = TestDatabase.Create();
            var screening = AddScreening(db);
            var endpoint = Factory.Create<DeleteMovieScreeningEndpoint>(db);

            await endpoint.HandleAsync(new DeleteMovieScreeningRequest(screening.Id), default);

            var result = endpoint.HttpContext.Response.StatusCode;
            var expected = StatusCodes.Status204NoContent;
            Assert.Equal(expected, result);
            Assert.Empty(db.MovieScreenings);
        }

        [Fact]
        public async Task RefusesAScreeningWithTickets()
        {
            await using var db = TestDatabase.Create();
            var screening = AddScreening(db);
            var order = new Order { User = new User { Email = "jan@example.com" } };
            db.Tickets.Add(new Ticket { MovieScreening = screening, Order = order, Seating = "A1" });
            db.SaveChanges();
            var endpoint = Factory.Create<DeleteMovieScreeningEndpoint>(db);

            await endpoint.HandleAsync(new DeleteMovieScreeningRequest(screening.Id), default);

            var result = endpoint.HttpContext.Response.StatusCode;
            var expected = StatusCodes.Status409Conflict;
            Assert.Equal(expected, result);
            Assert.Single(db.MovieScreenings);
        }

        [Fact]
        public async Task AnswersNotFoundForAnUnknownScreening()
        {
            await using var db = TestDatabase.Create();
            var endpoint = Factory.Create<DeleteMovieScreeningEndpoint>(db);

            await endpoint.HandleAsync(new DeleteMovieScreeningRequest(999), default);

            var result = endpoint.HttpContext.Response.StatusCode;
            var expected = StatusCodes.Status404NotFound;
            Assert.Equal(expected, result);
        }
    }
}
