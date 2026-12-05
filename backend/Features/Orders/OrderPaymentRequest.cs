using FastEndpoints;
using FluentValidation;

namespace backend.Features.Orders
{
    public record OrderPaymentRequest(int Id);

    public class OrderPaymentRequestValidator : Validator<OrderPaymentRequest>
    {
        public OrderPaymentRequestValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
