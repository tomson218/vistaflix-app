---
name: write-tests
description: Write unit or integration tests for VistaFlix, backend (xUnit in backend.Tests/, or backend.IntegrationTests/ against PostgreSQL) or frontend (Vitest next to the code), in the project's result/expected style, then run them. Use when asked to add, fix or extend tests, or after adding logic that should be covered.
---

# Write unit tests

The rules are in `ai-docs/backend-tests.md` and `ai-docs/frontend-tests.md`. This skill is the step-by-step procedure.

## Shape of every test

Arrange, act, assert. The value under test goes into `result`, the value it should equal into `expected`:

```csharp
var request = new CreateCheckoutRequest(1, ["Z99"]);

var result = validator.Validate(request);

var expected = "'Z99' is not a seat in this hall.";
Assert.Contains(result.Errors, error => error.ErrorMessage == expected);
```

```ts
const result = describeItems(getPageItems(5, 10));

const expected = '1 … 4 5 6 … 10';
expect(result).toBe(expected);
```

- A bool result or a matcher like `toBeDisabled()` needs only `result`: `Assert.True(result)`, `expect(result).toBeDisabled()`.
- In `[Theory]` / `it.each` tables, `expected` is a parameter.
- **Don't copy strings from the code.** Messages, labels and URL prefixes come from constants the code exports, and the test imports them. Export the constant if it doesn't exist yet. A value used as both input and expected goes into one local variable. Only the output of formatting (dates, prices, descriptions) stays a literal: building it from constants would repeat the code under test.
- One behaviour per test. If a test checks two things, split it.
- Test names say the behaviour: `RefreshAsync_RejectsAnAccessToken`, `'disables Next on the last page'`.
- The project code style applies to tests too: named conditions, no `_` parameters, `toSorted` instead of `sort`, comments in English.

## Backend (xUnit)

- **Where:** `backend.Tests/`, with folders that mirror `backend/` (`Shared/`, `Services/`, `Services/Payments/`, `Features/<Area>/`). Class `<Thing>Tests`, namespace `backend.Tests.<Folder>`.
- **Database:** `TestDatabase.Create()` gives each test its own EF Core in-memory database. Implement `IDisposable` and dispose it. Set navigation properties explicitly (`Order.User = user`, `MovieScreening.Movie = movie`): their defaults are new objects, which EF would insert as extra rows.
- **Configuration:** `TestConfiguration.Create()` holds test signing keys (keyed by the `SigningKey` enum).
- **FastEndpoints:** code that creates JWTs (`JwtBearer.CreateToken`) needs `Factory.RegisterTestServices(services => { });` in the test constructor.
- **Services:** `Options.Create(new PaymentSettings())` and `NullLogger<T>.Instance`. Without a Stripe key, `OrderPaymentService` never calls Stripe, so only the non-Stripe paths can be unit-tested.
- **Validators:** `new XValidator().Validate(request)`, then check `result.Errors` by `PropertyName` or `ErrorMessage`.
- **Order type:** add `using Order = backend.Domain.Orders.Order;` when the file imports FastEndpoints.
- **Run:** `dotnet test backend.Tests`. While the API is running it locks the Debug build, so use `dotnet test backend.Tests -c Release`.

## Backend integration tests (xUnit + PostgreSQL)

For behaviour that needs the real database or the HTTP pipeline (SQL queries, constraints, cascades, cookies, CSRF, roles), follow [Integration tests](../../../ai-docs/backend-tests.md#integration-tests).

- **Where:** `backend.IntegrationTests/`, folders mirror `backend/`. Class `<Area>Tests` with `[Collection(ApiCollection.Name)]`, extending `IntegrationTest(api)`.
- **Run:** `dotnet test backend.IntegrationTests` (`-c Release` while the API runs). It needs the local PostgreSQL server running.

## Frontend (Vitest)

- **Where:** next to the code: `getPageItems.ts` gets `getPageItems.test.ts`, and a component gets `<Component>.test.tsx` in its folder.
- Import `describe`, `it`, `expect` and `vi` from `vitest` (there are no globals). Use `@/` paths.
- **Environment:** tests run in Node. A component test starts with `// @vitest-environment jsdom` on its first line. Render with `@testing-library/react`, query by role and accessible name (`getByRole('button', { name: 'Page 3' })`), and click with `userEvent`.
- **Mocks:** `vi.fn()` for callbacks, then compare `mock.calls` with an `expected` array.
- **API errors:** build an `AxiosError` with a `response` (`status`, `data`, `headers: {}`, `config: { headers: new AxiosHeaders() }`) instead of mocking axios.
- **Dates and prices:** build dates from local parts (`new Date(2026, 11, 5)`), so tests pass in any time zone. `Intl` puts a no-break space before "zł", so replace `\s` with a plain space before comparing.
- **Run:** `pnpm test`. On Windows Git Bash, if the pnpm shim fails, use `node node_modules/vitest/vitest.mjs run`.

## Finish

1. Run the suite you changed. All tests must pass, and a new test should fail if you break the code it covers.
2. Frontend: also run `tsc -b` and ESLint (`node node_modules/typescript/bin/tsc -b`, `node node_modules/eslint/bin/eslint.js .`) and Prettier (`node node_modules/prettier/bin/prettier.cjs --check .`).
3. If a test exposes a real bug, fix the code rather than the test. Reproduce it in the running app if you can (see `run-app`), and say so in your report.

## Frontend integration tests (Vitest + MSW)

For a flow across pages (login and redirects, booking, admin access), follow [Integration tests](../../../ai-docs/frontend-tests.md#integration-tests).

- **Where:** `<Page>.integration.test.tsx` next to the route the flow starts from, with `// @vitest-environment jsdom`.
- **How:** `setupMockApi()`, answers with `server.use(...)`, then `renderApp(url)`; check `pathname()` or what's on the page.
- **Query hooks:** `<hook>.test.tsx` next to the hook, with `renderQueryHook(() => useHook(...))`; see [Query hook tests](../../../ai-docs/frontend-tests.md#query-hook-tests).

## End-to-end tests (Cypress)

For a flow that needs the real API and database in a browser, follow [End-to-end tests](../../../ai-docs/frontend-tests.md#end-to-end-tests-cypress).

- **Where:** `frontend/cypress/e2e/<area>.cy.ts`; data setup and clean-up helpers in `cypress/support/api.ts`.
- **Run:** start the API and `pnpm dev` (see the `run-app` skill), then `cd frontend && pnpm e2e`. Check types with `pnpm exec tsc -p cypress`.
