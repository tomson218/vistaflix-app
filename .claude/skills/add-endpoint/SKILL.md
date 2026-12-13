---
name: add-endpoint
description: Add a new FastEndpoints API endpoint to the VistaFlix backend in the project's feature-folder style, then expose it to the frontend. Use when asked to add or change an API route.
---

# Add a backend endpoint

## 1. Files

Create `backend/Features/<Area>/<Action>/`, for example `Features/Orders/GetOrder/`:

| File | Contents |
| --- | --- |
| `<Action>Request.cs` | `public record <Action>Request(int Id, ...);` (route, query and body fields) |
| `<Action>Response.cs` | A record with what the client needs. Don't return EF entities. |
| `<Action>Validator.cs` | `Validator<<Action>Request>` with FluentValidation rules. Ids use `GreaterThan(0)`. |
| `<Action>Endpoint.cs` | `Endpoint<TRequest, TResponse>` with dependencies injected through the primary constructor |

The namespace is `backend.Features.<Area>.<Action>`.

## 2. Endpoint shape

```csharp
public override void Configure()
{
    Get("/{id}");                       // relative to the group prefix
    Group<OrdersGroup>();               // sets /api/v1/orders and the OpenAPI tag
    Description(x => x.Produces(404));  // list the error codes it can return
}

public override async Task HandleAsync(GetOrderRequest req, CancellationToken ct)
{
    var order = await db.Orders.SingleOrDefaultAsync(o => o.Id == req.Id, ct);

    if (!OrderExists(order))
    {
        await Send.NotFoundAsync(ct);
        return;
    }

    if (!CanAccessOrder(order))
    {
        await Send.ForbiddenAsync(ct);
        return;
    }

    await Send.OkAsync(new GetOrderResponse(...), ct);
}

private static bool OrderExists([NotNullWhen(true)] Order? order) => order.IsPresent();

private bool CanAccessOrder(Order order) => User.CanAccessDataOf(order.UserId);
```

- Every condition gets a name. Bool helpers have positive names and are negated with `!` at the call site.
- Null-check helpers carry `[NotNullWhen(true)]` and use `IsPresent()` / `IsBlank()`.
- User data is checked with `User.CanAccessDataOf(userId)`, which lets admins through. The current user's id is in the `TokenService.UserIdClaim` claim.
- Endpoints require login by default. Call `AllowAnonymous()` only for public routes.
- POST, PUT and DELETE are protected by `CsrfMiddleware`. Nothing to add unless the caller is an external service such as a webhook, which goes into `CsrfMiddleware.ExemptPaths`.
- Paged lists take a `PagedRequest` and return a response with `PageInfo` (`Shared/Pagination`).
- Money is `int` grosze. Ids are `int`.

## 3. Database changes

When you change an entity in `Domain/`, add a migration (`dotnet ef migrations add <Name>`). CI fails if the model and the migrations don't match. Ask before applying it to a database with real data.

## 4. Check

1. Build: `dotnet build`, or build to a temp `OutDir` if the API is running (see `run-app`).
2. Restart the API and call the route with the CSRF header.
3. Check the success case and each error code: 400, 401, 403 and 404.

## 5. Frontend

Run the `sync-api-types` skill, then add a query in `features/<feature>/api/queries/` or a mutation in `features/<feature>/api/mutations/`, using the generated types.
