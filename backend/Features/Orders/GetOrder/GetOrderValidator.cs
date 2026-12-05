using FastEndpoints;
using FluentValidation;

namespace backend.Features.Orders.GetOrder
{
    public class GetOrderValidator : Validator<GetOrderRequest>
    {
        public GetOrderValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
