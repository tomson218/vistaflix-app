namespace backend.Features.Orders.CreateCheckout
{
    /// <param name="MovieScreeningId">The screening to buy tickets for.</param>
    /// <param name="Seats">Seat labels, e.g. ["D6", "D7"].</param>
    public record CreateCheckoutRequest(int MovieScreeningId, List<string> Seats);
}
