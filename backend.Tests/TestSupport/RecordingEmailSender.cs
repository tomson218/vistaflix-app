using backend.Services.Email;

namespace backend.Tests.TestSupport
{
    /// <summary>Keeps the e-mails instead of sending them; with <see cref="Fails"/> it acts like an unreachable mail server.</summary>
    public class RecordingEmailSender : IEmailSender
    {
        public List<EmailMessage> Sent { get; } = [];

        public bool Fails { get; set; }

        public Task SendAsync(EmailMessage message, CancellationToken ct)
        {
            if (Fails)
                throw new IOException("The mail server is unreachable.");

            Sent.Add(message);
            return Task.CompletedTask;
        }
    }
}
