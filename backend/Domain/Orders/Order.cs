using backend.Domain.Tickets;
using backend.Domain.Users;

namespace backend.Domain.Orders
{
    public class Order
    {
        public int Id { get; set; }
        /// <summary>Total price in grosze (1 PLN = 100 grosze).</summary>
        public int TotalAmount { get; set; }
        public User User { get; set; } = new User();
        public int UserId { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<Ticket> Tickets { get; set; } = new();
    }
}
