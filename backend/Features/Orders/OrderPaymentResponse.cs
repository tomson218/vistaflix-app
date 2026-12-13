using backend.Domain.Orders;

namespace backend.Features.Orders
{
    /// <param name="OrderId">The order being paid for.</param>
    /// <param name="Status">Pending while Stripe hasn't confirmed the payment, Paid once it has, Expired when the seats were released.</param>
    /// <param name="MovieScreeningId">The screening the order is for; null once an expired order's tickets are gone.</param>
    /// <param name="Seats">The order's seats, e.g. "D6"; for a cancelled order, the seats it held.</param>
    public record OrderPaymentResponse(int OrderId, OrderStatus Status, int? MovieScreeningId, List<string> Seats);
}
