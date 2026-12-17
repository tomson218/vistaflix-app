# Backend tests

xUnit unit tests in `backend.Tests/`, next to `backend/` (inside it, the API and its Docker image would compile them). Folders mirror the backend. For step-by-step help, use the `write-tests` skill.

## Shape

```csharp
var request = new PagedRequest { PageSize = 10 };

var result = PageInfo.Create(request, totalCount: 11);

var expected = 2;
Assert.Equal(expected, result.TotalPages);
```

- **Order:** arrange, act into `result`, then assert against `expected`. A bool result uses only `Assert.True(result)`.
- **One behaviour per test**, named after it: `RefreshAsync_RejectsAnAccessToken`.
- **No copied strings.** Use the code's constants (`CreateCheckoutValidator.DuplicateSeatsMessage`). Only formatted output, such as dates, stays a literal.

## Helpers

- **Database:** `TestDatabase.Create()` gives each test its own in-memory database. Set `Order.User` and `MovieScreening.Movie` yourself, or EF inserts extra rows.
- **Configuration:** `TestConfiguration.Create()` holds the test signing keys.
- **JWT code** needs `Factory.RegisterTestServices(services => { });` first.

## Run

Run `dotnet test backend.Tests`, and add `-c Release` while the API is running. CI runs them too. For tests against a real database, see [Integration tests](#integration-tests).

## Integration tests

`backend.IntegrationTests/` runs the whole API in memory (`WebApplicationFactory`) against a real PostgreSQL database, `vistaflix_test`. Use them for what the in-memory database can't show: SQL translation, constraints and cascades, cookies, CSRF and roles.

```csharp
[Collection(ApiCollection.Name)]
public class OrderTests(ApiFactory api) : IntegrationTest(api)
{
    [Fact]
    public async Task GetUserOrders_IsForbiddenForAnotherUsersOrders()
    {
        var customer = TestData.User("john@example.com");
        var otherCustomer = TestData.User("jane@example.com");
        await Api.SeedAsync(customer, otherCustomer);
        var client = await Api.CreateClientForAsync(customer);

        var result = await client.GetAsync(Routes.UserOrders(otherCustomer.Id));

        var expected = HttpStatusCode.Forbidden;
        Assert.Equal(expected, result.StatusCode);
    }
}
```

- **Every class** has `[Collection(ApiCollection.Name)]` and extends `IntegrationTest`: one shared API, tests run one at a time, and the database is emptied before each test.
- **Arrange** with `TestData` and save one graph with `Api.SeedAsync(...)`. Check what the API saved with `Api.CreateDbContext()`.
- **Clients:** `Api.CreateAnonymousClientAsync()` keeps cookies and sends the CSRF token; `Api.CreateClientForAsync(user)` also logs in. Routes live in `Routes`, JSON options in `ApiFactory.Json`.
- **Stripe:** online payment is off on `Api`, and the background expiry job doesn't run. For payment tests, pass `Api.WithStripe` to `CreateClientForAsync` / `CreateAnonymousClientAsync`: the same API with payment on, whose Stripe calls go to `Api.Stripe` (`FakeStripe`). Arrange a session with `Api.Stripe.AddSession()`, let the customer pay with `Pay(sessionId)`, make Stripe refuse with `RefusesNewSessions` / `RefusesToExpire`, and build signed webhooks with `Webhook(eventType, sessionId)`. It is emptied before each test.
- **E-mail:** nothing leaves the API. `Api.Mailbox` keeps every e-mail it sends (`Sent`); `Fails = true` acts like an unreachable mail server. In unit tests, use `RecordingEmailSender`, or `FakeSmtpServer` to check what really goes over SMTP.
- **Database:** the connection from `backend/.env.local` with the database swapped for `vistaflix_test`, or `ConnectionStrings__IntegrationTests`. The name must end with `_test`, because every run drops it and rebuilds it from the migrations.

Run `dotnet test backend.IntegrationTests` (`-c Release` while the API runs). CI runs them against a PostgreSQL service container.

## Coverage

`bash scripts/backend-coverage.sh` runs the unit and integration tests with coverage, merges the two reports (EF migrations left out) and fails below 80% of the lines; set `MIN_COVERAGE` to try another bar. CI runs it in the integration test job. The HTML report is in `coverage/backend/report/index.html`.
