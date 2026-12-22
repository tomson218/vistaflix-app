# 🎬 VistaFlix

[![CI](https://github.com/tomson218/vistaflix-app/actions/workflows/ci.yml/badge.svg)](https://github.com/tomson218/vistaflix-app/actions/workflows/ci.yml)
[![CD](https://github.com/tomson218/vistaflix-app/actions/workflows/cd.yml/badge.svg)](https://github.com/tomson218/vistaflix-app/actions/workflows/cd.yml)

VistaFlix is a full-stack cinema web application for browsing the film programme, viewing screening details and managing ticket orders.

> **Project status:** in active development. Browsing the programme, seat selection, online payment with Stripe, the tickets, orders and account pages, and the admin panel all work. Automated deployment is still to come.

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Design](#design)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Local development](#local-development)
- [API overview](#api-overview)
- [Security](#security)
- [CI/CD](#cicd)
- [Project structure](#project-structure)
- [Roadmap](#roadmap)

## Features

- 🎥 Film programme with a date picker and screening details
- 💺 Seat selection on a live seat map, up to 10 seats per order
- 💳 Online payment with Stripe Checkout; seats are held for 15 minutes while you pay
- ✉️ A confirmation e-mail after each purchase, with the tickets attached as a PDF (one page and QR code per seat), which can be downloaded again from My orders
- 🎟️ My tickets, My orders and My account pages
- 🛠️ Admin panel to add, edit and delete films and screenings
- 📱 Booking designed for phones first, with large tap targets and a seat map that fits the screen
- 🔐 Registration, login, logout and automatic session refresh
- 🍪 Access and refresh tokens stored in `HttpOnly` cookies
- 🛡️ CSRF protection on every state-changing request
- 👥 `User` and `Admin` roles with per-user access to personal data
- 🐳 One-command startup with Docker Compose
- 🚀 Automated build, lint, smoke test and image publishing

## Screenshots

From signing up to paying for seats and getting the tickets by e-mail, in the order a user goes through the app. The films and accounts shown are demo data.

| | |
|---|---|
| **1. Log in**<br>![Login page](docs/screenshots/01-login.png) | **2. Or create an account**<br>![Registration page](docs/screenshots/02-register.png) |
| **3. Pick a day in the programme**<br>![The programme for one day](docs/screenshots/03-programme.png) | **4. Open a screening**<br>![Screening details](docs/screenshots/04-screening-details.png) |
| **5. Choose your seats**<br>![Seat map with selected and taken seats](docs/screenshots/05-seat-picker.png) | **6. Check the order and pay**<br>![Order summary with the Pay button](docs/screenshots/06-order-summary.png) |
| **7. Payment received**<br>![Payment confirmation](docs/screenshots/07-payment-success.png) | **8. My tickets**<br>![My tickets](docs/screenshots/08-my-tickets.png) |
| **9. My orders**<br>![My orders](docs/screenshots/09-my-orders.png) | **10. My account**<br>![My account](docs/screenshots/10-my-account.png) |
| **11. The confirmation e-mail, with the tickets attached**<br>![Confirmation e-mail in Mailpit with the PDF attachment](docs/screenshots/11-confirmation-email.png) | **12. The tickets PDF, one page and QR code per seat**<br>![Tickets PDF with a QR code](docs/screenshots/12-tickets-pdf.png) |

### On a phone

On narrow screens the links to every account page and **Log out** sit behind a hamburger button, on the programme and on the account pages alike. The page you are on is highlighted.

| | |
|---|---|
| **My orders on a phone**<br>![My orders on a phone, with the hamburger button](docs/screenshots/mobile-01-my-orders.png) | **The menu, open**<br>![Open menu with My tickets, My orders, My account and Log out](docs/screenshots/mobile-02-menu.png) |

### Admin panel

Admins see **Admin** in the header and manage the programme there.

| | |
|---|---|
| **13. Films**<br>![Films list in the admin panel](docs/screenshots/13-admin-films.png) | **14. Add or edit a film**<br>![Film form with genres to choose from](docs/screenshots/14-admin-film-form.png) |
| **15. Screenings**<br>![Upcoming screenings in the admin panel](docs/screenshots/15-admin-screenings.png) | **16. Add or edit a screening**<br>![Screening form with the film, hall, start and price](docs/screenshots/16-admin-screening-form.png) |

## Design

The look comes from a cinema foyer: warm near-black walls, cream lettering and the amber of marquee bulbs.

- **Colours:** amber marks only the main action, the picked day and selected seats; taken seats are deep red. The app has one dark theme, and its colours are tokens in [`frontend/src/index.css`](frontend/src/index.css).
- **Tickets as the motif:** screenings, bought tickets and the login page are all drawn as tickets with a tear-off stub.
- **Type:** Bricolage Grotesque for headings, Geist for text, and JetBrains Mono for showtimes and seat numbers.
- **PDF tickets:** the same amber, darkened so it stays readable on white paper.

Who the app is for and the principles behind it are in [PRODUCT.md](PRODUCT.md).

## Tech stack

| Area | Technologies |
| --- | --- |
| **Backend** | .NET 10, C#, [FastEndpoints](https://fast-endpoints.com/) (REPR pattern), Entity Framework Core 10 |
| **Database** | PostgreSQL 17 |
| **Frontend** | React 19, TypeScript, Vite, React Router |
| **Data and forms** | TanStack Query, Axios, React Hook Form, Zod |
| **UI** | Tailwind CSS, shadcn/ui |
| **Infrastructure** | Docker, Docker Compose, nginx, GitHub Actions, GitHub Container Registry |

## Architecture

```mermaid
flowchart LR
    Browser -->|HTTP| Nginx["frontend<br/>nginx + React app"]
    Nginx -->|/api| Api["backend<br/>.NET API"]
    Api --> Db[("db<br/>PostgreSQL")]
    Migrate["migrate<br/>runs once at startup"] --> Db
```

The browser only talks to the `frontend` container. nginx serves the React app and forwards `/api` requests to the backend, so the app and the API share one origin. The backend and database are not exposed outside the Docker network.

## Getting started

### Prerequisites

- [Docker](https://www.docker.com/) with Docker Compose
- [OpenSSL](https://www.openssl.org/), which is included with Git Bash on Windows

### Run the application

1. Clone the repository:

   ```bash
   git clone https://github.com/tomson218/vistaflix-app.git
   cd vistaflix-app
   ```

2. Create your environment file:

   ```bash
   cp .env.example .env
   ```

3. Replace every `change-me` value in `.env`. Generate a separate value for each secret:

   ```bash
   openssl rand -hex 48
   ```

4. Start the stack:

   ```bash
   docker compose up --build
   ```

5. Open [http://localhost:8080](http://localhost:8080).

Database migrations run automatically before the backend starts.

The app is served on `FRONTEND_PORT`; its nginx passes `/api` on to the backend inside Docker. The API (`http://localhost:8081`) and PostgreSQL (`localhost:5433`, user and password from `.env`) are also published, but only on `127.0.0.1`, so other computers can't reach them. On a server, keep it that way: published on all interfaces, the database would be open to the network, and on Linux Docker bypasses ufw/firewalld. If the `migrate` service stops with "…SigningKey is missing or shorter than 32 characters", a signing key in `.env` is still `change-me` or too short: replace it with the output of `openssl rand -hex 48` and run `docker compose up --build` again.

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | Yes | Database password |
| `TOKEN_SIGNING_KEY` | Yes | Signs access tokens (at least 32 characters) |
| `REFRESH_TOKEN_SIGNING_KEY` | Yes | Signs refresh tokens (at least 32 characters) |
| `CSRF_SIGNING_KEY` | Yes | Signs CSRF tokens (at least 32 characters) |
| `POSTGRES_DB` | No | Database name, defaults to `vistaflix` |
| `POSTGRES_USER` | No | Database user, defaults to `vistaflix` |
| `FRONTEND_PORT` | No | Public port, defaults to `8080` |
| `BACKEND_PORT` | No | The API on this computer only (`127.0.0.1`), defaults to `8081` |
| `DB_PORT` | No | PostgreSQL on this computer only (`127.0.0.1`), defaults to `5433` |
| `STRIPE_SECRET_KEY` | No | Stripe secret key; online payment is off without it |
| `STRIPE_WEBHOOK_SECRET` | No | Signing secret of the Stripe webhook endpoint |
| `SMTP_HOST` | No | SMTP server for the purchase e-mails; e-mail is off without it |
| `SMTP_PORT` | No | SMTP port, defaults to `587` |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | No | SMTP login, if the server needs one |
| `EMAIL_FROM_ADDRESS` | No | Sender of the purchase e-mails, e.g. `tickets@example.com`; e-mail is off without it |

### Create an admin account

New accounts always get the `User` role. To promote an account, register it first and then run:

```bash
docker compose exec db psql -U vistaflix -d vistaflix \
  -c "UPDATE \"Users\" SET \"Role\" = 'Admin' WHERE \"Email\" = 'you@example.com';"
```

Log in again afterwards to receive a token with the new role. The admin panel is then under **Admin** in the header.

When the API runs locally in Development (`dotnet run`), it seeds an admin account for you: `admin@vistaflix.local` / `Admin123!`.

### Run the smoke test

With the stack running:

```bash
bash scripts/smoke-test.sh
```

## Local development

Use this setup to run the backend and frontend directly on your machine. It requires the [.NET 10 SDK](https://dotnet.microsoft.com/download), [Node.js 24](https://nodejs.org/), [pnpm](https://pnpm.io/), the [`dotnet-ef`](https://learn.microsoft.com/ef/core/cli/dotnet) tool and a running PostgreSQL server.

### Backend

Create `backend/.env.local`:

```env
ConnectionStrings__DefaultConnection=Host=localhost;Port=5432;Database=vistaflix;Username=postgres;Password=your-password
TokenSigningKey=generate-with-openssl
RefreshTokenSigningKey=generate-with-openssl
CsrfSigningKey=generate-with-openssl
# Optional: online payment (Stripe test mode)
Stripe__SecretKey=sk_test_...
Stripe__WebhookSecret=whsec_...
# Only with an Organization API key (sk_org_...): the account it acts on
Stripe__AccountId=acct_...
# Optional: purchase confirmation e-mails (see E-mail below)
Email__SmtpHost=localhost
Email__SmtpPort=1025
Email__Security=None
Email__FromAddress=tickets@vistaflix.local
```

Apply the migrations and start the API (`dotnet tool restore` installs the pinned `dotnet-ef`):

```bash
cd backend
dotnet tool restore
dotnet ef database update
dotnet run --launch-profile http
```

The API runs at `http://localhost:5105`, with Swagger UI at `http://localhost:5105/swagger`. Swagger is only available in the Development environment.

### Frontend

Create `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:5105
```

Install the dependencies and start the dev server:

```bash
cd frontend
pnpm install
pnpm dev
```

The app runs at `http://localhost:5173`.

### Payments

Tickets are paid with [Stripe Checkout](https://docs.stripe.com/payments/checkout). "Pay" on the order summary holds the seats in a pending order for 15 minutes and opens Stripe's payment page. Afterwards Stripe sends the user to `/payment/success` or `/payment/cancelled`; unpaid orders release their seats when the hold runs out.

1. Copy the test secret key from the [Stripe dashboard](https://dashboard.stripe.com/test/apikeys) into `Stripe__SecretKey` and restart the API.
2. Pay with the test card `4242 4242 4242 4242`, any future expiry date and any CVC.

The success page asks Stripe for the payment status itself, so webhooks are optional locally. To test them too, install the [Stripe CLI](https://docs.stripe.com/stripe-cli), run the command below and put the `whsec_...` secret it prints into `Stripe__WebhookSecret`:

```bash
stripe listen --forward-to localhost:5105/api/v1/orders/stripe-webhook
```

### E-mail

Once an order is paid, the customer gets an e-mail with the film, date, hall, seats, total and a link to the tickets, and the tickets as a PDF attachment: one page per seat, with a QR code that names the ticket, order and seat. It is sent once per order, whether the webhook or the success page confirms the payment first. A mail server that fails is logged and doesn't affect the payment. Without `Email__SmtpHost` and `Email__FromAddress` nothing is sent.

To read the e-mails locally, run [Mailpit](https://mailpit.axllent.org/), which catches everything and shows it at `http://localhost:8025`, and use the `Email__` settings above:

```bash
docker run --rm -p 1025:1025 -p 8025:8025 axllent/mailpit
```

The PDF is made with [QuestPDF](https://www.questpdf.com/) and stored in PostgreSQL (`TicketDocuments`, a `bytea` blob per order), so the e-mail and every later download from My orders (`GET /orders/{id}/tickets-pdf`) hand out the same file. Orders paid before this get their PDF made and stored on the first download. If the PDF can't be made, the e-mail goes without it. QuestPDF's Community license is free for companies with under $1M yearly revenue; a bigger one needs a paid license.

In production, set `Email__Security` to `StartTls` (port 587) or `SslOnConnect` (port 465), so the login never travels unencrypted.

### Tests

| Tests | Command | What they cover |
| --- | --- | --- |
| Backend unit tests | `dotnet test backend.Tests` | Validators, services and endpoint logic, with an in-memory database |
| Backend integration tests | `dotnet test backend.IntegrationTests` | The whole API over HTTP (cookies, CSRF, roles) against a real PostgreSQL database |
| Frontend unit and integration tests | `cd frontend && pnpm test` | Schemas, helpers and components; the TanStack Query hooks; and whole pages with the real routes, axios and TanStack Query, all against a fake API (Vitest + MSW) |
| End-to-end tests | `cd frontend && pnpm e2e` (`pnpm e2e:open` to watch) | The real app in a browser (Cypress): signing up, logging in and out, booking seats up to the payment step, and the admin panel. Needs the API and `pnpm dev` running |

The integration tests use a second database, `vistaflix_test`, on the same PostgreSQL server as `ConnectionStrings__DefaultConnection` in `backend/.env.local`. They build it from the migrations on every run and empty it before each test, so the development data is never touched. To use another server, set `ConnectionStrings__IntegrationTests`; the database name must end with `_test`.

## API overview

All routes are prefixed with `/api/v1`.

| Method | Route | Access |
| --- | --- | --- |
| `GET` | `/auth/csrf` | Public |
| `POST` | `/auth/register` | Public |
| `POST` | `/auth/login` | Public |
| `POST` | `/auth/refresh` | Valid refresh cookie |
| `POST` | `/auth/logout` | Public |
| `GET` | `/auth/me` | Logged in |
| `GET` | `/movies`, `/movies/{id}` | Logged in |
| `POST`, `PUT`, `DELETE` | `/movies`, `/movies/{id}` | Admin |
| `GET` | `/movieScreenings`, `/movieScreenings/{id}` | Logged in |
| `POST`, `PUT`, `DELETE` | `/movieScreenings`, `/movieScreenings/{id}` | Admin |
| `GET` | `/users`, `/orders`, `/tickets` | Admin |
| `GET` | `/users/{id}` | Account owner or admin |
| `GET` | `/orders/{id}`, `/orders/users/{id}`, `/orders/{id}/tickets-pdf` | Order owner or admin |
| `GET` | `/tickets/{id}` | Ticket owner or admin |
| `POST` | `/orders/checkout` | Logged in |
| `POST` | `/orders/{id}/payment/confirm`, `/orders/{id}/payment/cancel` | Order owner or admin |
| `POST` | `/orders/stripe-webhook` | Stripe (signed, no CSRF token) |

Every `POST`, `PUT`, `PATCH` and `DELETE` request must include a valid `X-CSRF-Token` header. The token comes from `GET /auth/csrf`.

## Security

- **Passwords** are hashed with the ASP.NET Core password hasher.
- **Access tokens** last 5 minutes and **refresh tokens** last 4 hours. Both are stored in `HttpOnly`, `SameSite=Strict` cookies that JavaScript cannot read.
- **CSRF protection** uses a signed double-submit token that is checked on every state-changing request.
- **Authorization** is enforced on the server through roles and ownership checks.
- **Containers** run as non-root users.

> **Known limitation:** refresh tokens are not stored on the server. Logging out clears the browser's cookies, but a copied refresh token stays valid until it expires. Rotating `REFRESH_TOKEN_SIGNING_KEY` invalidates all sessions.

Production deployments must use HTTPS because authentication cookies are marked `Secure` outside the Development environment.

## CI/CD

Two GitHub Actions workflows:

- [CI](.github/workflows/ci.yml) runs on pushes and pull requests targeting `main` and `dev`.
- [CD](.github/workflows/cd.yml) runs after CI passes for a push to `main`, and builds the commit that CI tested.

| Workflow | Job | What it does |
| --- | --- | --- |
| CI | **Backend build and tests** | Builds the API, runs the xUnit tests and checks that migrations match the data model |
| CI | **Backend integration tests** | Runs the API against a PostgreSQL service container and tests it over HTTP |
| CI | **Frontend lint, tests and build** | Runs ESLint, the Prettier check, the Vitest tests, the TypeScript compiler and the production build |
| CI | **End-to-end tests (Cypress)** | Runs the API and the frontend against a PostgreSQL service container and clicks through signing up, booking and the admin panel |
| CI | **Docker smoke test** | Starts the full stack and tests the main user flows |
| CD | **Frontend lint and format** | Runs ESLint and the Prettier check again; no image is published unless they pass |
| CD | **Publish images** | Pushes the `backend`, `migrator` and `frontend` images to GitHub Container Registry |

Images are tagged with `latest` and the commit SHA:

```text
ghcr.io/tomson218/vistaflix-app-backend
ghcr.io/tomson218/vistaflix-app-migrator
ghcr.io/tomson218/vistaflix-app-frontend
```

The pipeline does not deploy to a server yet.

## Project structure

```text
vistaflix-app/
├── .claude/skills/       # Agent skills for Claude Code
├── ai-docs/              # Backend and frontend guides for AI agents
├── .github/workflows/    # CI and CD workflows
├── backend/
│   ├── Domain/           # Entities and the EF Core database context
│   ├── Features/         # API endpoints grouped by feature
│   ├── Migrations/       # EF Core migrations
│   ├── Services/         # Tokens, cookies and CSRF protection
│   └── Dockerfile
├── backend.Tests/        # Backend unit tests
├── backend.IntegrationTests/  # Backend tests over HTTP against PostgreSQL
├── frontend/
│   ├── src/
│   │   ├── components/   # Shared UI components
│   │   ├── features/     # API hooks, schemas and types by feature
│   │   └── routes/       # Application pages
│   ├── nginx.conf
│   └── Dockerfile
├── scripts/              # Smoke test
├── docker-compose.yml
├── PRODUCT.md            # Users, purpose and product principles
├── CLAUDE.md             # Guide for AI coding agents
└── .env.example
```

## Roadmap

- [x] Login and registration forms
- [x] Redirect unauthenticated visitors to the login page
- [x] Seat selection
- [x] Ticket purchasing and order summary
- [x] Admin panel for films and screenings
- [x] Unit tests for the backend (xUnit) and frontend (Vitest), run in CI
- [x] Backend integration tests over HTTP against a real PostgreSQL (`WebApplicationFactory`), run in CI
- [x] Frontend integration tests: login, session expiry, booking and the admin panel against a fake API (MSW), run in CI
- [x] End-to-end tests with Cypress: signing up, logging in and out, booking seats and the admin panel, run in CI

### Next, in order of priority

1. [ ] No double booking under load: a test that books the same seat from two requests at once, and a k6 load test with the results here
2. [ ] Monitoring: structured logging (Serilog), `/health` checks, and Prometheus + Grafana in Docker Compose
3. [ ] A check-in page that scans the QR code on the e-mailed tickets and marks a ticket as used
4. [ ] Decision records in `docs/adr/` and a short demo video at the top of this README

### Later

- [ ] Automated deployment
