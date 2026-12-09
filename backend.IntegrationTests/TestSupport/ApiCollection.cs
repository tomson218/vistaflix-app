namespace backend.IntegrationTests.TestSupport
{
    /// <summary>
    /// Every integration test class joins this collection: they share one API and one database,
    /// so xUnit runs them one after another instead of in parallel.
    /// </summary>
    [CollectionDefinition(Name)]
    public class ApiCollection : ICollectionFixture<ApiFactory>
    {
        public const string Name = "API";
    }
}
