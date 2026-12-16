using MailKit;
using MailKit.Net.Smtp;
using Microsoft.Extensions.Options;
using MimeKit;

namespace backend.Services.Email
{
    /// <summary>Sends e-mails through the SMTP server in <see cref="EmailSettings"/>; does nothing while that isn't configured.</summary>
    public class SmtpEmailSender(IOptions<EmailSettings> options, ILogger<SmtpEmailSender> logger) : IEmailSender
    {
        // A slow mail server must not hold up the payment request that triggered the e-mail for long.
        private static readonly TimeSpan Timeout = TimeSpan.FromSeconds(30);

        private readonly EmailSettings settings = options.Value;

        public async Task SendAsync(EmailMessage message, CancellationToken ct)
        {
            if (!settings.IsConfigured)
            {
                logger.LogInformation("E-mail is not configured, so \"{Subject}\" was not sent.", message.Subject);
                return;
            }

            using var client = new SmtpClient { Timeout = (int)Timeout.TotalMilliseconds };

            await client.ConnectAsync(settings.SmtpHost, settings.SmtpPort, settings.Security, ct);

            if (settings.HasLogin)
                await client.AuthenticateAsync(settings.Username, settings.Password ?? string.Empty, ct);

            await client.SendAsync(new SendRequest(ToMimeMessage(message, settings.FromAddress)), ct);
            await client.DisconnectAsync(quit: true, ct);
        }

        private MimeMessage ToMimeMessage(EmailMessage message, string fromAddress)
        {
            var body = new BodyBuilder { HtmlBody = message.HtmlBody, TextBody = message.TextBody };

            foreach (var attachment in message.Attachments)
                body.Attachments.Add(attachment.FileName, attachment.Content, ContentType.Parse(attachment.ContentType));

            var mimeMessage = new MimeMessage
            {
                Subject = message.Subject,
                Body = body.ToMessageBody(),
            };
            mimeMessage.From.Add(new MailboxAddress(settings.FromName, fromAddress));
            mimeMessage.To.Add(new MailboxAddress(message.ToName, message.To));

            return mimeMessage;
        }
    }
}
