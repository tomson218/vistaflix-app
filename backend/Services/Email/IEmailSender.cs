namespace backend.Services.Email
{
    /// <summary>Sends e-mails; the integration tests swap it for one that only records them.</summary>
    public interface IEmailSender
    {
        Task SendAsync(EmailMessage message, CancellationToken ct);
    }
}
