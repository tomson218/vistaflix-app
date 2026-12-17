using System.Collections.Concurrent;
using backend.Services.Email;

namespace backend.IntegrationTests.TestSupport
{
    /// <summary>Takes the place of the SMTP server for the whole API: it keeps every e-mail the API sends.</summary>
    public class FakeMailbox : IEmailSender
    {
        private readonly ConcurrentQueue<EmailMessage> sent = new();

        public IReadOnlyList<EmailMessage> Sent => sent.ToList();

        /// <summary>Acts like an unreachable mail server.</summary>
        public bool Fails { get; set; }

        public void Reset()
        {
            sent.Clear();
            Fails = false;
        }

        public Task SendAsync(EmailMessage message, CancellationToken ct)
        {
            if (Fails)
                throw new IOException("The mail server is unreachable.");

            sent.Enqueue(message);
            return Task.CompletedTask;
        }
    }
}
