namespace backend.Tests.TestSupport
{
    /// <summary>
    /// For services that only reach the network through Stripe: the unit tests leave Stripe unconfigured,
    /// so any HTTP call would be a bug, and this factory makes it fail loudly.
    /// </summary>
    public class UnusedHttpClientFactory : IHttpClientFactory
    {
        public HttpClient CreateClient(string name) =>
            throw new InvalidOperationException($"The unit tests never call the network (asked for the '{name}' client).");
    }
}
