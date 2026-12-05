using backend.Shared.Pagination;
using FluentValidation;

namespace backend.Features.Orders.GetUserOrders
{
    public class GetUserOrdersValidator : PagedRequestValidator<GetUserOrdersRequest>
    {
        public GetUserOrdersValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
