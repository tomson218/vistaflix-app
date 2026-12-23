# VistaFlix

Cinema ticket booking: browse screenings, pick seats, pay with Stripe, see tickets and orders.

## Folders

```text
backend/          .NET 10 API (FastEndpoints, EF Core, PostgreSQL, Stripe)
backend.Tests/    xUnit unit tests
backend.IntegrationTests/  xUnit tests over HTTP against PostgreSQL (vistaflix_test)
frontend/         React 19 + Vite + TypeScript (TanStack Query, Tailwind, shadcn/ui)
ai-docs/          guides, code style and tests for each side
.claude/skills/   step-by-step procedures
.github/workflows ci.yml (build, test, smoke test), cd.yml (publish images)
```

## Read before you start

| Working on | Read |
| --- | --- |
| Backend | [backend](ai-docs/backend.md), [code style](ai-docs/backend-code-style.md), [tests](ai-docs/backend-tests.md) |
| Frontend | [frontend](ai-docs/frontend.md), [code style](ai-docs/frontend-code-style.md), [tests](ai-docs/frontend-tests.md) |

## Commands

| What | Command |
| --- | --- |
| API (port 5105) | `cd backend && dotnet run --launch-profile http` |
| Backend tests | `dotnet test backend.Tests` (`-c Release` while the API runs) |
| Integration tests | `dotnet test backend.IntegrationTests` (`-c Release` while the API runs) |
| Frontend (port 5173) | `cd frontend && pnpm dev` |
| Frontend checks | `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm build` |
| Coverage (CI needs 80% of lines) | `bash scripts/backend-coverage.sh`, `cd frontend && pnpm test:coverage` |
| Cyclomatic complexity report (above 6 fails the backend build and the frontend lint) | `bash scripts/complexity-report.sh` → `complexity/report.md` |
| E2E tests (Cypress) | `cd frontend && pnpm e2e`, with the API and `pnpm dev` running |
| Full stack (port 8080) | `docker compose up --build` |

## Skills

`run-app`, `add-endpoint`, `add-page`, `sync-api-types`, `write-tests`, `check-style`, `impeccable` (UI design: `/impeccable critique`, `audit`, `polish`, ...).

## Rules everywhere

- Name every condition. Bool helpers have positive names, negated with `!`.
- Comments are in English and explain why.
- Never read or print `.env.local` values.
- Work on a branch, and commit only when asked.
