namespace backend.Services.Email
{
    /// <summary>One e-mail to one recipient, with an HTML body and a plain-text one for clients that don't show HTML.</summary>
    public record EmailMessage(string To, string ToName, string Subject, string HtmlBody, string TextBody)
    {
        public IReadOnlyList<EmailAttachment> Attachments { get; init; } = [];
    }
}
