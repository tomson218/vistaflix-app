namespace backend.Domain.Orders
{
    public enum OrderStatus
    {
        /// <summary>Waiting for payment; its seats are held until <see cref="Order.ExpiresAt"/>.</summary>
        Pending,
        Paid,
        /// <summary>Not paid in time or cancelled; its tickets were removed, so the seats are free again.</summary>
        Expired,
    }
}
