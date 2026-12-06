using FastEndpoints;
using FluentValidation;

namespace backend.Features.Tickets.GetTicket
{
    public class GetTicketValidator : Validator<GetTicketRequest>
    {
        public GetTicketValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
