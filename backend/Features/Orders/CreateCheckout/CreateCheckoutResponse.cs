namespace backend.Features.Orders.CreateCheckout
{
    /// <param name="OrderId">The new pending order.</param>
    /// <param name="CheckoutUrl">Stripe's payment page; send the user there.</param>
    /// <param name="ExpiresAt">When the seats stop being held if the order isn't paid.</param>
    public record CreateCheckoutResponse(int OrderId, string CheckoutUrl, DateTime ExpiresAt);
}
