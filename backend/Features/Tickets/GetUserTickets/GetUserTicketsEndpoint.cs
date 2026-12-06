using backend.Domain;
using backend.Domain.Orders;
using backend.Domain.Tickets;
using backend.Services;
using backend.Shared.Pagination;
using FastEndpoints;

namespace backend.Features.Tickets.GetUserTickets
{
    /// <summary>
    /// Returns one page of a user's paid tickets. Upcoming (and unfiltered) tickets come soonest screening first,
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
            if (!CanAccessTicketsOf(req.Id))
            {
                await Send.ForbiddenAsync(ct);
                return;
            }

            var userTickets = db.Tickets
                .Where(t => t.Order.UserId == req.Id)
                .Where(t => t.Order.Status == OrderStatus.Paid);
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
            // Queries run only when enumerated, so building this one costs nothing when it isn't used.
            var orderTickets = tickets.Where(t => t.OrderId == orderId);

            return hasOrderFilter ? orderTickets : tickets;
        }

        private static IQueryable<Ticket> FilterByPeriod(IQueryable<Ticket> tickets, TicketPeriod? period, DateTime now)
        {
            var isUpcoming = period == TicketPeriod.Upcoming;
            var isPast = period == TicketPeriod.Past;
            var upcomingTickets = tickets.Where(t => t.MovieScreening.ScreeningDateTime >= now);
            var pastTickets = tickets.Where(t => t.MovieScreening.ScreeningDateTime < now);

            if (isUpcoming)
                return upcomingTickets;

            if (isPast)
                return pastTickets;

            return tickets;
        }

        private static IOrderedQueryable<Ticket> OrderForPeriod(IQueryable<Ticket> tickets, TicketPeriod? period)
        {
            var isPast = period == TicketPeriod.Past;

            return isPast ? MostRecentScreeningFirst(tickets) : SoonestScreeningFirst(tickets);
        }

        private static IOrderedQueryable<Ticket> SoonestScreeningFirst(IQueryable<Ticket> tickets) =>
            ThenBySeat(tickets.OrderBy(t => t.MovieScreening.ScreeningDateTime));

        private static IOrderedQueryable<Ticket> MostRecentScreeningFirst(IQueryable<Ticket> tickets) =>
            ThenBySeat(tickets.OrderByDescending(t => t.MovieScreening.ScreeningDateTime));

        // Tickets for the same screening in seat order; the id keeps the order stable across pages.
        private static IOrderedQueryable<Ticket> ThenBySeat(IOrderedQueryable<Ticket> tickets) =>
            tickets.ThenBy(t => t.Seating).ThenBy(t => t.Id);

        // Users see only their own tickets; admins see everyone's.
        private bool CanAccessTicketsOf(int userId) => User.CanAccessDataOf(userId);
    }
}
