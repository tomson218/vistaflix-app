# VistaFlix

Cinema ticket booking app: browse the programme, pick seats, pay with Stripe Checkout, see tickets and orders.

## Folders

```text
vistaflix-app/
├── backend/                  # .NET 10 API (FastEndpoints, EF Core, PostgreSQL, Stripe)
│   ├── Features/<Area>/<Action>/   # one endpoint: Endpoint, Request, Response, Validator
│   ├── Domain/               # entities and VistaFlixContext
│   ├── Services/             # auth tokens, cookies, CSRF; Payments/ for Stripe
│   ├── Shared/               # pagination, seat layout, time helpers
│   └── Migrations/           # EF Core migrations
├── backend.Tests/            # xUnit unit tests for the backend
├── frontend/                 # React 19 + Vite + TypeScript (TanStack Query, Tailwind 4, shadcn/ui)
│   └── src/
│       ├── features/<feature>/   # api/, components/, hooks/, types/, schemas/
│       ├── routes/<Page>/    # pages
│       ├── shared/           # code used by several features
│       ├── components/ui/    # shadcn primitives
│       └── api/generated/    # types generated from OpenAPI (don't edit)
├── ai-docs/                  # backend and frontend guides and code style
├── .claude/skills/           # run-app, sync-api-types, add-endpoint
├── .github/workflows/        # ci.yml (build, lint, smoke test), cd.yml (publish images)
├── scripts/smoke-test.sh     # end-to-end checks against Docker Compose
└── docker-compose.yml
```

## Read before you start

| Working on | Read |
| --- | --- |
| Backend | [ai-docs/backend.md](ai-docs/backend.md) and [ai-docs/backend-code-style.md](ai-docs/backend-code-style.md) |
| Frontend | [ai-docs/frontend.md](ai-docs/frontend.md) and [ai-docs/frontend-code-style.md](ai-docs/frontend-code-style.md) |

## Commands

- API: `cd backend && dotnet run --launch-profile http` (port 5105)
- Backend tests: `dotnet test backend.Tests` (add `-c Release` while the API is running)
- Frontend: `cd frontend && pnpm dev` (port 5173); check with `pnpm lint`, `pnpm test` and `pnpm build`
- Full stack: `docker compose up --build` (port 8080)

The skills in `.claude/skills/` have the details: `run-app`, `sync-api-types` and `add-endpoint`.

## Rules everywhere

- Name every condition, and give bool helpers positive names (negate them with `!`).
- Comments are in English and explain why, not what.
- Never read or print the values in `.env.local` files.
- Work on a branch and commit only when asked. Don't stage `backend/bin` or `backend/obj`.
