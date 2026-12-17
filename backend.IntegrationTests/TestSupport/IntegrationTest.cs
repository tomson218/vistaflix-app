namespace backend.IntegrationTests.TestSupport
{
    /// <summary>Base class for integration tests: each test starts from an empty database.</summary>
    public abstract class IntegrationTest(ApiFactory api) : IAsyncLifetime
    {
        protected ApiFactory Api { get; } = api;

        public Task InitializeAsync()
        {
            Api.Stripe.Reset();
            Api.Mailbox.Reset();
            return Api.ResetDatabaseAsync();
        }

        public Task DisposeAsync() => Task.CompletedTask;
    }
}
