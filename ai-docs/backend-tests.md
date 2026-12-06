# Backend tests

xUnit tests in `backend.Tests/`, next to `backend/` (inside it, the API and its Docker image would compile them). Folders mirror the backend. For step-by-step help, use the `write-tests` skill.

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

Run `dotnet test backend.Tests`, and add `-c Release` while the API is running. CI runs them too.
