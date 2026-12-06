---
name: run-app
description: Start the VistaFlix backend and frontend locally and drive them to check a change works. Use when asked to run, start or screenshot the app, or to verify a change in the real app.
---

# Run VistaFlix locally

## Prerequisites

- PostgreSQL running, and `backend/.env.local` with the connection string and signing keys. Check that the file exists and which keys it has, **but never read or print its values.**
- `frontend/.env.local` with `VITE_API_BASE_URL=http://localhost:5105`.

## Start

Start each in the background and keep it running:

```bash
# API on http://localhost:5105 (Swagger UI: /swagger, spec: /swagger/v1/swagger.json)
cd backend && dotnet run --launch-profile http

# Frontend on http://localhost:5173
cd frontend && pnpm dev
```

The pnpm bin shims can fail under Git Bash on Windows with `Cannot find module ...\.pnpm\...`. In that case call the tools through node:

```bash
node node_modules/vite/bin/vite.js --port 5173 --strictPort
node node_modules/typescript/bin/tsc -b
node node_modules/eslint/bin/eslint.js .
```

## Rebuild the backend without stopping it

A running API locks `bin/`. To check that it compiles, build to another folder:

```bash
dotnet build --nologo -v q -p:OutDir=<temp-folder>/buildcheck/
```

To run the new code, stop the API first (`Get-Process backend | Stop-Process` on Windows), then start it again.

## Drive it

- **API:** every POST, PUT and DELETE needs the CSRF header. Call `GET /api/v1/auth/csrf` first, then send its `token` as `X-CSRF-Token`, with cookies included. Don't send `Content-Type: application/json` on a request without a body, or FastEndpoints returns 400.
- **UI:** use Playwright (`playwright-core` with `channel: 'msedge'` on Windows). Log in on `/`, then open the page you changed, take a screenshot and **look at it**.
- **Payments:** Stripe test card `4242 4242 4242 4242`, any future date, any CVC. The card fields are in an iframe: click "Card" first, then fill `#payment-numberInput`, `#payment-expiryInput`, `#payment-cvcInput` and `#payment-nameInput`. Every attempt holds its seats for 15 minutes, so pick new seats for each run.

## Full stack in Docker

```bash
docker compose up --build   # app on http://localhost:8080
bash scripts/smoke-test.sh  # the same checks as CI
```
