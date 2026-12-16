namespace backend.Services.Email
{
    /// <summary>A file sent with an e-mail, e.g. "vistaflix-order-42-tickets.pdf" as "application/pdf".</summary>
    public record EmailAttachment(string FileName, string ContentType, byte[] Content);
}
