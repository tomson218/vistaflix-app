namespace backend.Services.Payments
{
    /// <summary>Stripe and redirect settings, read from configuration (e.g. Stripe__SecretKey in .env.local).</summary>
    public class PaymentSettings
    {
        public const string SectionName = "Stripe";

        /// <summary>Secret API key (sk_test_… in development). Online payment is off without it.</summary>
        public string? SecretKey { get; set; }

        /// <summary>
        /// The account (acct_…) to act on. Needed only with an Organization API key, which can reach several
        /// accounts; leave empty with an account's own key.
        /// </summary>
        public string? AccountId { get; set; }

        /// <summary>Signing secret of the webhook endpoint (whsec_…). Webhooks are rejected without it.</summary>
        public string? WebhookSecret { get; set; }

        /// <summary>Where Stripe sends the user back after paying or cancelling.</summary>
        public string FrontendBaseUrl { get; set; } = "http://localhost:5173";

        /// <summary>How long a pending order holds its seats.</summary>
        public static readonly TimeSpan SeatHoldDuration = TimeSpan.FromMinutes(15);

        public bool IsConfigured => !SecretKey.IsBlank();
    }
}
