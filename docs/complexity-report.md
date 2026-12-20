# Cyclomatic complexity

How complex VistaFlix's code is, function by function, how it is measured and kept in check, and what to watch. Numbers are from 20 December 2026 (branch `feature/cyclomatic-complexity`).

## In short

- **No function is over the limit.** The build fails above **6**, in the backend and in the frontend alike. The highest score on both sides is 6.
- **The backend is simple.** All 70 methods that branch at all score 6 or less, and 65 of them score 2–4. The two that were above 6 were split into named steps: `ReconcileAsync` went from 9 to 4, the create-checkout `HandleAsync` from 7 to 5.
- **The frontend was brought from 15 down to 6.** Thirteen functions scored 7–13. They were split into named helpers, hooks and smaller components, with the same behaviour (all 151 frontend tests pass). 254 of the 397 frontend functions have no branches at all.

## How it is measured

Cyclomatic complexity is the number of independent paths through a function: 1, plus 1 for every `if`, loop, `case`, `catch`, `&&`, `||`, `??`, `?.` and `? :`. It roughly equals the number of tests needed to run every path once.

| | Tool | Where |
| --- | --- | --- |
| Backend | .NET analyzer rule [CA1502](https://learn.microsoft.com/dotnet/fundamentals/code-analysis/quality-rules/ca1502), part of the .NET SDK | Limit in `backend/CodeMetricsConfig.txt`, switched on in `backend/.editorconfig`, turned into a build error in `backend/backend.csproj` |
| Frontend | ESLint's built-in [`complexity`](https://eslint.org/docs/latest/rules/complexity) rule | `frontend/eslint.config.js` |
| Report | `scripts/complexity-report.sh` collects both and `scripts/complexity-report.mjs` writes `complexity/report.md` | Also built by the **Cyclomatic complexity report** job in CI, as the `complexity-report` artifact |

| | Fails above | Flagged as close to the limit |
| --- | ---: | ---: |
| Backend | 6 (`dotnet build`) | 5–6 |
| Frontend | 6 (`pnpm lint`) | 5–6 |

Both fail locally and in CI. A function with more than six paths usually does more than one thing. Splitting it into named steps keeps each step readable and testable on its own.

In the frontend, ESLint counts every nested function separately: an event handler or a `.map` callback inside a component has its own score and doesn't add to the component's. Optional chaining (`movie?.title`) and `??` count as branches too, so a component that reads an optional value in many places reaches 6 quickly.

Why no extra library: Microsoft's dedicated metrics package (`Microsoft.CodeAnalysis.Metrics`) was tried first. Its `Metrics.exe` is a .NET Framework program that can't load .NET 10 projects (it exits with code 7), and it runs only on Windows, so CI couldn't use it. CA1502 uses the same metric engine, runs inside the normal build on any OS, and needs nothing installed.

## Results

| | Functions | Average | Highest | Close to the limit | Over the limit |
| --- | ---: | ---: | ---: | ---: | ---: |
| Backend (C#) | 70 | 2.80 | 6 | 5 | 0 |
| Frontend (TypeScript) | 397 | 1.71 | 6 | 21 | 0 |

The backend counts only methods that branch (complexity 2 or more), because CA1502 doesn't report straight-line methods; that is why its average looks higher. The frontend counts every function in `frontend/src`, tests excluded.

| Complexity | Backend | Frontend |
| --- | ---: | ---: |
| 1 | not reported | 254 |
| 2–4 | 65 | 122 |
| 5–6 | 5 | 21 |
| 7–10 | 0 | 0 |
| over 10 | 0 | 0 |

### Highest in the backend

| Complexity | Method | Where |
| ---: | --- | --- |
| 6 | `<Main>$` (startup) | `backend/Program.cs:1` |
| 5 | `SeedScreeningsAsync` | `backend/Domain/DevelopmentDataSeeder.cs:217` |
| 5 | `PasswordIsValid` | `backend/Features/Auth/Login/LoginEndpoint.cs:41` |
| 5 | `HandleAsync` (create checkout) | `backend/Features/Orders/CreateCheckout/CreateCheckoutEndpoint.cs:35` |
| 5 | `RefreshAsync` | `backend/Services/TokenService.cs:36` |

Split to meet the limit of 6, with the same behaviour (all 132 unit and 94 integration tests pass, including the payment ones through the fake Stripe):

| Method | Before | After | Now split into |
| --- | ---: | ---: | --- |
| `OrderPaymentService.ReconcileAsync` | 9 | 4 | `CanAskStripeAbout` (2), `ReadSessionAsync` (3), `ApplySessionAsync` (3) |
| `CreateCheckoutEndpoint.HandleAsync` | 7 | 5 | `HoldSeatsAndOpenSessionAsync` (3) |

`Program.cs` sits exactly at the limit: its six paths are the startup checks of the signing keys and the Development-only setup. A new `if` there will fail the build, so move such setup into an extension method.

### Highest in the frontend

Ten functions sit exactly at 6:

- `AdminMovies`, `MovieScreeningDetails`, `OrderSummaryContent`, `PaymentSuccess`, `SeatPicker` and `UserTickets`: page components with the loading and error states of one or two queries.
- `CheckoutButton`, `applyServerErrors` and `getServerErrorMessage`, which this change didn't touch.
- `isRetriableCsrfRejection`, the CSRF retry condition taken out of the axios handler.

### What was split in the frontend

| Function | Before | After | How |
| --- | ---: | ---: | --- |
| `ScreeningFormDialog` | 13 | 5 | `screeningFormDefaults`, `dialogText` (title and button for new vs. edit), `MovieSelectField`, shared `FormServerError` and `SubmitButton` |
| axios response error handler | 12 | 4 | Named conditions `isRetriableCsrfRejection` and `isRetriableExpiredSession`, and the steps `retryWithNewCsrfToken` and `retryAfterSessionRefresh` |
| `MovieHeader` | 12 | 5 | `headerTitle` and `differentOriginalTitle` |
| `DayScreenings` | 11 | 3 | `screeningsStart` (today starts now), and `DayScreeningsList` with early returns for loading, error and no screenings |
| `OrderSummary` | 11 | 3 | Checks the link and the seats, then hands over to `OrderSummaryContent` (6), which loads the order. Also uses `useScreeningIdParam` and `useScreeningMovieQuery` |
| `PaymentCancelled` | 11 | 5 | `useCancelPayment` (the query and the seat refresh), and `CancelledPaymentResult` (5) |
| `UserTickets` | 11 | 6 | `useCurrentUserId`, `useOrderIdFilter`, `hasAnyTickets`, and `NoTickets` |
| `AdminScreenings` | 10 | 5 | Loads the films and screenings, then hands over to `AdminScreeningsContent` (5), which holds the table and dialogs |
| `MovieFormDialog` | 9 | 3 | `movieFormDefaults`, `dialogText`, `FormServerError`, `SubmitButton` |
| `MovieScreeningDetails` | 9 | 6 | `useScreeningIdParam`, `useScreeningMovieQuery` |
| `PaymentSuccess` | 8 | 6 | `useConfirmPayment` (the query and the list refresh) |
| `AdminMovies` | 7 | 6 | `getMutationErrorMessage` |
| `SeatPicker` | 7 | 6 | `useScreeningIdParam` |

These helpers are shared rather than one-off:

- `useScreeningIdParam`, `useCurrentUserId`, `useScreeningMovieQuery` and `getMutationErrorMessage` replace code that was repeated across pages. `UserAccount` and `UserOrders` use `useCurrentUserId` too.
- `FormServerError` and `SubmitButton` are also used by the login and register forms.

## What to do

1. **Keep the limit at 6 on both sides.** Any new function above it fails the build or lint, locally and in CI.
2. **When a page reaches 6, split it as the pages above do.** The parent checks the URL and loads the data. A `…Content` component gets the loaded data as props. Two other things help:
   - TanStack Query narrows `data` after `isPending` and `isError` checks in the same function, so keep those checks next to where the data is used.
   - Optional values read in many places belong in a small helper or hook.
3. **Watch `Program.cs`** (6). Add new startup setup as an extension method, not as another `if`.

## Run it yourself

```bash
bash scripts/complexity-report.sh
```

It needs the .NET SDK, Node and the frontend's packages (`pnpm install` in `frontend`), and writes `complexity/report.md` with every function's score and links to the code. The build is placed in `complexity/build`, so it doesn't disturb a running API.
