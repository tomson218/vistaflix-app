using backend.Domain.Movies;
using backend.Domain.MovieScreenings;
using backend.Domain.Tickets;
using backend.Domain.Users;
using backend.Features.Movies.DeleteMovie;
using backend.Tests.TestSupport;
using FastEndpoints;
using Microsoft.AspNetCore.Http;
using Order = backend.Domain.Orders.Order;

namespace backend.Tests.Features.Movies
{
    public class DeleteMovieEndpointTests
    {
        [Fact]
        public async Task RefusesAFilmWhoseScreeningHasTickets()
        {
            await using var db = TestDatabase.Create();
            var movie = new Movie { Title = "Deep Signal" };
            var screening = new MovieScreening { Movie = movie, Name = "Matinee", CinemaHall = "Hall A" };
            var order = new Order { User = new User { Email = "jan@example.com" } };
            db.Tickets.Add(new Ticket { MovieScreening = screening, Order = order, Seating = "A1" });
            db.SaveChanges();
            var endpoint = Factory.Create<DeleteMovieEndpoint>(db);

            await endpoint.HandleAsync(new DeleteMovieRequest(movie.Id), default);

            var result = endpoint.HttpContext.Response.StatusCode;
            var expected = StatusCodes.Status409Conflict;
            Assert.Equal(expected, result);
            Assert.Single(db.Movies);
        }

        [Fact]
        public async Task DeletesAFilmWithoutTickets()
        {
            await using var db = TestDatabase.Create();
            var movie = new Movie { Title = "Deep Signal" };
            db.Movies.Add(movie);
            db.SaveChanges();
            var endpoint = Factory.Create<DeleteMovieEndpoint>(db);

            await endpoint.HandleAsync(new DeleteMovieRequest(movie.Id), default);

            var result = endpoint.HttpContext.Response.StatusCode;
            var expected = StatusCodes.Status204NoContent;
            Assert.Equal(expected, result);
            Assert.Empty(db.Movies);
        }
    }
}
