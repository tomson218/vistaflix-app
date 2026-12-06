# Backend

.NET 10 API built with FastEndpoints, EF Core with Npgsql (PostgreSQL), FluentValidation and Stripe.net. The code style is in [backend-code-style.md](backend-code-style.md).

## Layout

| Folder | Contents |
| --- | --- |
| `Features/<Area>/<Action>/` | One endpoint: `<Action>Endpoint.cs`, `Request`, `Response` and `Validator` |
| `Features/<Area>/<Area>Group.cs` | The `/api/v1/<area>` prefix and the OpenAPI tag |
| `Domain/` | Entities and `VistaFlixContext` |
| `Services/` | Tokens, auth cookies, CSRF, null-check extensions; `Payments/` for Stripe |
| `Shared/` | Pagination (`PagedRequest`, `PageInfo`), seat layout, time helpers |
| `Migrations/` | EF Core migrations. CI fails when they don't match the model. |

To add a route, use the `add-endpoint` skill.

## Tests

- Unit tests live in `backend.Tests/` (xUnit), outside `backend/`, so the API project and its Docker image don't compile them. Folders mirror the backend (`Shared/`, `Services/`, `Features/`).
- `TestSupport/TestDatabase` gives each test its own EF Core in-memory database. `TestSupport/TestConfiguration` holds test signing keys.
- Code that calls FastEndpoints' `JwtBearer` needs `Factory.RegisterTestServices(services => { })` first.
- Every test reads arrange → act → assert: the value under test goes into `result`, the value it should equal into `expected` (`Assert.Equal(expected, result)`). Bool results use `Assert.True(result)` directly.
- Run with `dotnet test backend.Tests`. While the API is running it locks the Debug build, so add `-c Release`.

## Auth

- Cookies: `access_token` (JWT), `refresh_token`, and `csrf_token`.
- Every non-GET request must send the CSRF token in the `X-CSRF-Token` header (`CsrfMiddleware`). The Stripe webhook is the only exempt route.
- Endpoints require login by default. `AllowAnonymous()` is only for public routes.
- Check access to user data with `User.CanAccessDataOf(userId)`. It lets the owner and admins through.
- The current user's id is in the `TokenService.UserIdClaim` claim.

## Data

- Ids are `int`, validated with `GreaterThan(0)`. Never `uint`: Postgres has no unsigned types, and EF creates shadow keys.
- Money is `int` in grosze (1 PLN = 100 grosze). Never `decimal`.
- Enums are serialized as strings, and numeric enum values are rejected.
- Responses are records. Never return EF entities.

## Orders and payments

- An order goes `Pending` → `Paid` or `Expired`. Seats are held for 15 minutes (`PaymentSettings.SeatHoldDuration`).
- `OrderPaymentService.ReconcileAsync` is the only place that reads Stripe and changes the status. It is called by:
  - the confirm and cancel endpoints;
  - the Stripe webhook;
  - `PendingOrderExpiryService`, a background job that runs every minute;
  - checkout, for orders whose hold has run out.
- `Expired` deletes the order's tickets, which frees the seats.

## Configuration

- Secrets are in `backend/.env.local` (loaded with DotNetEnv). Never read or print their values.
- Swagger and the demo data seeder only run in Development.
