using backend.Domain.Orders;

namespace backend.Domain.TicketDocuments
{
    /// <summary>
    /// The PDF with an order's tickets, kept as a blob: the e-mail attaches it, and the customer can download the same
    /// file again later, even if the screening is changed afterwards.
    /// </summary>
    public class TicketDocument
    {
        public int Id { get; set; }
        public int OrderId { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public byte[] Content { get; set; } = [];
        public DateTime CreatedAt { get; set; }
        public Order Order { get; set; } = null!;
    }
}
