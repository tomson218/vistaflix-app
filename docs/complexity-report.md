# Cyclomatic complexity

How complex VistaFlix's code is, function by function, how it is measured and kept in check, and what to look at first. Numbers are from 20 December 2026 (`dev` at `c285ccf`).

## In short

- **No function is over its limit.** The build fails above **6 in the backend** and **15 in the frontend**. The highest scores are 6 and 13.
- **The backend is simple.** All 70 methods that branch at all score 6 or less, and 65 of them score 2–4. The two that were above 6 were split into named steps: `ReconcileAsync` went from 9 to 4, the create-checkout `HandleAsync` from 7 to 5.
- **Seven frontend functions score above 10**, all page components or the axios error handler. Only the axios handler and `ScreeningFormDialog` are worth refactoring now. The others score high mostly because of `?.` and `??`, which ESLint counts as branches.

## How it is measured

Cyclomatic complexity is the number of independent paths through a function: 1, plus 1 for every `if`, loop, `case`, `catch`, `&&`, `||`, `??`, `?.` and `? :`. It roughly equals the number of tests needed to run every path once.

| | Tool | Where |
| --- | --- | --- |
| Backend | .NET analyzer rule [CA1502](https://learn.microsoft.com/dotnet/fundamentals/code-analysis/quality-rules/ca1502), part of the .NET SDK | Limit in `backend/CodeMetricsConfig.txt`, switched on in `backend/.editorconfig`, turned into a build error in `backend/backend.csproj` |
| Frontend | ESLint's built-in [`complexity`](https://eslint.org/docs/latest/rules/complexity) rule | `frontend/eslint.config.js` |
| Report | `scripts/complexity-report.sh` collects both and `scripts/complexity-report.mjs` writes `complexity/report.md` | Also built by the **Cyclomatic complexity report** job in CI, as the `complexity-report` artifact |

| | Fails the build above | Flagged as close to the limit |
| --- | ---: | ---: |
| Backend | 6 (`dotnet build`) | 5–6 |
| Frontend | 15 (`pnpm lint`) | 11–15 |

Both fail locally and in CI. The backend limit is strict on purpose: an endpoint or service method with more than six paths is a sign it does more than one thing, and C# methods are easy to split into named private steps. React components carry their loading, error and empty states in one function, so the frontend keeps the looser 15 (with McCabe's usual 10 as the point to start splitting).

Why no extra library: Microsoft's dedicated metrics package (`Microsoft.CodeAnalysis.Metrics`) was tried first. Its `Metrics.exe` is a .NET Framework program that can't load .NET 10 projects (it exits with code 7), and it runs only on Windows, so CI couldn't use it. CA1502 uses the same metric engine, runs inside the normal build on any OS, and needs nothing installed.

## Results

| | Functions | Average | Highest | Close to the limit | Over the limit |
| --- | ---: | ---: | ---: | ---: | ---: |
| Backend (C#) | 70 | 2.80 | 6 | 5 | 0 |
| Frontend (TypeScript) | 369 | 1.82 | 13 | 7 | 0 |

The backend counts only methods that branch (complexity 2 or more), because CA1502 doesn't report straight-line methods; that is why its average looks higher. The frontend counts every function in `frontend/src`, tests excluded.

| Complexity | Backend | Frontend |
| --- | ---: | ---: |
| 1 | not reported | 248 |
| 2–4 | 65 | 100 |
| 5–6 | 5 | 8 |
| 7–10 | 0 | 6 |
| 11–15 | 0 | 7 |
| over 15 | 0 | 0 |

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

| Complexity | Function | Where | Mainly from |
| ---: | --- | --- | --- |
| 13 | `ScreeningFormDialog` | `frontend/src/features/admin/components/ScreeningFormDialog/ScreeningFormDialog.tsx:49` | new vs. edit in four places, field error messages |
| 12 | axios response error handler | `frontend/src/api/axiosInstance.ts:55` | two long retry conditions |
| 12 | `MovieHeader` | `frontend/src/features/movies/components/MovieHeader/MovieHeader.tsx:14` | eight `?.` on an optional `movie` |
| 11 | `DayScreenings` | `frontend/src/features/movieScreenings/components/DayScreenings/DayScreenings.tsx:18` | today vs. another day; loading, error, empty and result states |
| 11 | `OrderSummary` | `frontend/src/routes/OrderSummary/index.tsx:18` | invalid link, no seats chosen, loading and error of two queries |
| 11 | `PaymentCancelled` | `frontend/src/routes/PaymentCancelled/index.tsx:25` | no order id, loading, error, paid anyway, seats to retry |
| 11 | `UserTickets` | `frontend/src/routes/UserTickets/index.tsx:23` | loading and error of two queries, order filter, no tickets |
| 10 | `AdminScreenings` | `frontend/src/routes/AdminScreenings/index.tsx:25` | loading and error of two queries, empty list, open dialogs |

## What to do

1. **Split the axios error handler** (`axiosInstance.ts:55`, 12). Its two retry conditions are long and unnamed, which also goes against the project rule to name every condition. Move them into `isCsrfRejection(error, request)` and `isExpiredSession(error, request)`. The handler drops to about 5, and each rule can be unit-tested on its own.
2. **Slim down `ScreeningFormDialog`** (13). Move the new-vs-edit defaults and the field error lookups into small helpers, or split the form body into its own component.
3. **Leave `MovieHeader` as it is, or pass it a loaded movie.** Its 12 comes from `movie?.…` on every line while the movie loads; the real decisions are about four. Rendering a separate placeholder until the movie arrives would remove the optional chaining, but the gain is cosmetic.
4. **Accept the page components at 10–11 for now.** Their branches are mostly the usual loading, error and empty states of one or two queries. If one grows, pull those states into a shared wrapper rather than adding more branches.
5. **Keep the limits.** 6 in the backend; 15 in the frontend, with 10 as the point to start splitting. Lower the frontend limit to 12 once the axios handler and `ScreeningFormDialog` are refactored, so new code can't creep back up.

## Run it yourself

```bash
bash scripts/complexity-report.sh
```

It needs the .NET SDK, Node and the frontend's packages (`pnpm install` in `frontend`), and writes `complexity/report.md` with every function's score and links to the code. The build is placed in `complexity/build`, so it doesn't disturb a running API.
