# Backend

.NET 10 API: FastEndpoints, EF Core with PostgreSQL, FluentValidation, Stripe.net. See also [backend-code-style.md](backend-code-style.md) and [backend-tests.md](backend-tests.md).

## Layout

| Folder | Contents |
| --- | --- |
| `Features/<Area>/<Action>/` | One endpoint: `Endpoint`, `Request`, `Response`, `Validator` |
| `Features/<Area>/<Area>Group.cs` | The `/api/v1/<area>` prefix and OpenAPI tag |
| `Domain/` | Entities and `VistaFlixContext` |
| `Services/` | Tokens, cookies, CSRF; `Payments/` for Stripe; `Email/` for the purchase e-mail; `Tickets/` for the tickets PDF |
| `Shared/` | Pagination, seat layout, time |
| `Migrations/` | EF Core migrations (CI checks they match the model) |

To add a route, use the `add-endpoint` skill.

## Auth

- Cookies `access_token`, `refresh_token` and `csrf_token`. Non-GET requests send the CSRF token in `X-CSRF-Token`; only the Stripe webhook is exempt.
- Endpoints require login by default.
- Check access with `User.CanAccessDataOf(userId)`, which lets the owner and admins through.
- Admin-only routes call `Roles(nameof(UserRole.Admin))`. `/auth/me` returns the role, so the frontend can show the admin panel.
- In Development, the seeder creates `DevelopmentDataSeeder.AdminEmail` / `AdminPassword`.

## Data

- Ids are `int` with `GreaterThan(0)`. Money is `int` grosze. Never `uint` or `decimal`.
- Enums travel as strings. Responses are records, never EF entities.

## Orders

- An order goes `Pending` → `Paid` or `Expired`. Seats are held for 15 minutes.
- Only `OrderPaymentService.ReconcileAsync` reads Stripe and changes the status. The confirm and cancel endpoints, the webhook, checkout and a background job (every minute) call it.
- `Expired` deletes the tickets, which frees the seats.
- Becoming `Paid` sends the customer `PurchaseConfirmationEmail`. `MarkPaidAsync` flips the status with one conditional `UPDATE`, so when the webhook and the success page confirm at once, only one of them sends it. Sending failures are logged, never thrown. Without `Email__SmtpHost` and `Email__FromAddress` nothing is sent; Mailpit works locally (see the README).
- The e-mail attaches the tickets PDF (`TicketPdf`, QuestPDF + QRCoder). `TicketDocumentStore` makes it once and keeps it as a blob in `TicketDocuments` (unique per order), so the e-mail and `GET /orders/{id}/tickets-pdf` send the same bytes. A PDF that fails is logged and the e-mail goes without it.

## Films and screenings

- Admins create, update and delete them.
- Deleting is refused (409) while any ticket exists, so customers never lose a ticket. Editing is always allowed.
- Dates are stored in UTC, because PostgreSQL only takes UTC.

## Configuration

Secrets are in `backend/.env.local`; never read or print them. Swagger and demo data only run in Development.
