using backend.Services.Email;
using backend.Tests.TestSupport;
using MailKit.Security;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace backend.Tests.Services.Email
{
    public class SmtpEmailSenderTests
    {
        private static readonly EmailMessage Message =
            new("john@example.com", "John Smith", "Your tickets for Northbound", "<p>Enjoy the show!</p>", "Enjoy the show!");

        private static SmtpEmailSender CreateSender(EmailSettings settings) =>
            new(Options.Create(settings), NullLogger<SmtpEmailSender>.Instance);

        private static EmailSettings SettingsFor(FakeSmtpServer server) => new()
        {
            SmtpHost = "localhost",
            SmtpPort = server.Port,
            Security = SecureSocketOptions.None,
            FromAddress = "tickets@vistaflix.example",
        };

        [Fact]
        public async Task SendAsync_DeliversTheMessageToTheSmtpServer()
        {
            await using var server = new FakeSmtpServer();

            await CreateSender(SettingsFor(server)).SendAsync(Message, CancellationToken.None);

            var result = await server.ReceivedMessage;
            Assert.Contains($"Subject: {Message.Subject}", result);
        }

        [Fact]
        public async Task SendAsync_SendsFromTheConfiguredAddress()
        {
            await using var server = new FakeSmtpServer();

            await CreateSender(SettingsFor(server)).SendAsync(Message, CancellationToken.None);

            var result = await server.ReceivedMessage;
            Assert.Contains("From: VistaFlix <tickets@vistaflix.example>", result);
        }

        [Fact]
        public async Task SendAsync_AttachesTheFiles()
        {
            await using var server = new FakeSmtpServer();
            var message = Message with { Attachments = [new EmailAttachment("tickets.pdf", "application/pdf", [1, 2, 3])] };

            await CreateSender(SettingsFor(server)).SendAsync(message, CancellationToken.None);

            var result = await server.ReceivedMessage;
            Assert.Contains("Content-Type: application/pdf; name=tickets.pdf", result);
        }

        [Fact]
        public async Task SendAsync_WithoutAnSmtpServer_SendsNothing()
        {
            var sender = CreateSender(new EmailSettings());

            var result = await Record.ExceptionAsync(() => sender.SendAsync(Message, CancellationToken.None));

            Assert.Null(result);
        }

        [Fact]
        public void IsConfigured_NeedsASenderAddress()
        {
            var settings = new EmailSettings { SmtpHost = "localhost" };

            var result = settings.IsConfigured;

            Assert.False(result);
        }
    }
}
