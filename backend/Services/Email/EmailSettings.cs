using System.Diagnostics.CodeAnalysis;
using MailKit.Security;

namespace backend.Services.Email
{
    /// <summary>The SMTP server that sends the app's e-mails, read from configuration (e.g. Email__SmtpHost in .env.local).</summary>
    public class EmailSettings
    {
        public const string SectionName = "Email";

        /// <summary>E.g. smtp.sendgrid.net, or localhost with Mailpit in development. E-mail is off without it.</summary>
        public string? SmtpHost { get; set; }

        public int SmtpPort { get; set; } = 587;

        /// <summary>Auto uses TLS on port 465 and STARTTLS where the server offers it; None suits a local Mailpit.</summary>
        public SecureSocketOptions Security { get; set; } = SecureSocketOptions.Auto;

        /// <summary>Leave empty for a server that needs no login, such as Mailpit.</summary>
        public string? Username { get; set; }

        public string? Password { get; set; }

        /// <summary>The sender address, e.g. tickets@vistaflix.example. E-mail is off without it.</summary>
        public string? FromAddress { get; set; }

        public string FromName { get; set; } = "VistaFlix";

        [MemberNotNullWhen(true, nameof(SmtpHost), nameof(FromAddress))]
        public bool IsConfigured => !SmtpHost.IsBlank() && !FromAddress.IsBlank();

        [MemberNotNullWhen(true, nameof(Username))]
        public bool HasLogin => !Username.IsBlank();
    }
}
