using backend.Domain;
using backend.Domain.Tickets;
using backend.Services;
using backend.Shared.Pagination;
using FastEndpoints;

namespace backend.Features.Tickets.GetUserTickets
{
    /// <summary>
    /// Returns one page of a user's tickets. Upcoming (and unfiltered) tickets come soonest screening first,
    /// past tickets most recent screening first.
    /// </summary>
    public class GetUserTicketsEndpoint(VistaFlixContext db) : Endpoint<GetUserTicketsRequest, GetUserTicketsResponse>
    {
        public override void Configure()
        {
            Get("/users/{Id}");
            Group<TicketsGroup>();
        }

        public override async Task HandleAsync(GetUserTicketsRequest req, CancellationToken ct)
        {
            var canAccessData = User.CanAccessDataOf(req.Id);

            if (!canAccessData)
            {
                await Send.ForbiddenAsync(ct);
                return;
            }

            var userTickets = db.Tickets.Where(t => t.Order.UserId == req.Id);
            var filteredTickets = FilterByPeriod(FilterByOrder(userTickets, req.OrderId), req.Period, DateTime.UtcNow);

            var (tickets, pageInfo) = await OrderForPeriod(filteredTickets, req.Period)
                .Select(t => new GetUserTicketsResponse.TicketDto(
                    t.Id,
                    t.OrderId,
                    t.Seating,
                    t.Amount,
                    t.MovieScreeningId,
                    t.MovieScreening.Name,
                    t.MovieScreening.CinemaHall,
                    t.MovieScreening.ScreeningDateTime,
                    t.MovieScreening.MovieId,
                    t.MovieScreening.Movie.Title,
                    t.MovieScreening.Movie.PosterPath))
                .ToPageAsync(req, ct);

            await Send.OkAsync(new GetUserTicketsResponse(tickets, pageInfo), ct);
        }

        private static IQueryable<Ticket> FilterByOrder(IQueryable<Ticket> tickets, int? orderId)
        {
            var hasOrderFilter = orderId.HasValue;

            return hasOrderFilter ? tickets.Where(t => t.OrderId == orderId) : tickets;
        }

        private static IQueryable<Ticket> FilterByPeriod(IQueryable<Ticket> tickets, TicketPeriod? period, DateTime now)
        {
            var isUpcoming = period == TicketPeriod.Upcoming;
            var isPast = period == TicketPeriod.Past;

            if (isUpcoming)
                return tickets.Where(t => t.MovieScreening.ScreeningDateTime >= now);

            if (isPast)
                return tickets.Where(t => t.MovieScreening.ScreeningDateTime < now);

            return tickets;
        }

        private static IOrderedQueryable<Ticket> OrderForPeriod(IQueryable<Ticket> tickets, TicketPeriod? period)
        {
            var isPast = period == TicketPeriod.Past;

            return isPast
                ? tickets.OrderByDescending(t => t.MovieScreening.ScreeningDateTime).ThenBy(t => t.Seating).ThenBy(t => t.Id)
                : tickets.OrderBy(t => t.MovieScreening.ScreeningDateTime).ThenBy(t => t.Seating).ThenBy(t => t.Id);
        }
    }
}
