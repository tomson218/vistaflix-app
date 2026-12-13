using backend.Shared.Pagination;
using FluentValidation;

namespace backend.Features.Tickets.GetUserTickets
{
    public class GetUserTicketsValidator : PagedRequestValidator<GetUserTicketsRequest>
    {
        public GetUserTicketsValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
            RuleFor(x => x.OrderId).GreaterThan(0);
            RuleFor(x => x.Period).IsInEnum();
        }
    }
}
