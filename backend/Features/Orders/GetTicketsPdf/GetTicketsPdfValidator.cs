using FastEndpoints;
using FluentValidation;

namespace backend.Features.Orders.GetTicketsPdf
{
    public class GetTicketsPdfValidator : Validator<GetTicketsPdfRequest>
    {
        public GetTicketsPdfValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
