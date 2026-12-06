# Backend code style

## Name every condition

Every part of an `if` has a name: either a variable, or a call to a well-named method.

```csharp
// No
if (x > 7 || x < 5)

// Yes
var isAboveMax = x > 7;
var isBelowMin = x < 5;

if (isAboveMax || isBelowMin)
```

A call to a well-named method already is a name, so it goes straight into the `if`. Don't copy it into a variable first.

Prefer a private helper method to a temporary bool variable when the check is about a domain idea:

```csharp
if (!OrderExists(order)) ...
if (!CanAccessOrder(order)) ...
if (HasPaymentFailed(eventType) && IsPending(order)) ...

private bool CanAccessOrder(Order order) => User.CanAccessDataOf(order.UserId);
private static bool IsPending(Order order) => order.Status == OrderStatus.Pending;
```

## Positive names, negated at the call site

Use `IsValidToken` with `!IsValidToken(payload)`, not `IsInvalidToken`. The same goes for `OrderExists`, `AccountExists`, `IsWebhookConfigured` and so on.

## Null checks

- Use the extensions in `Services/NullCheckExtensions.cs`: `IsPresent()`, `IsMissing()`, `IsBlank()`.
- Wrap a null check in a domain-named helper with `[NotNullWhen(true)]`, so the compiler knows the value isn't null after the `if`. This avoids `!` (null-forgiving) operators.

```csharp
private static bool OrderExists([NotNullWhen(true)] Order? order) => order.IsPresent();
private static bool IsWebhookConfigured([NotNullWhen(true)] string? secret) => !secret.IsBlank();
```

## Queries

- In EF queries, where a bool variable can't be used, split `&&` into chained `.Where(...)` calls. Write `||` as named subqueries joined with `.Concat(...)`.
- Repeated lookups get named helpers: `FindByGoogleSubjectAsync(...) ?? FindByEmailAsync(...)`.
- `??` fallback chains in object initialisers also become helpers (`FirstNameOf(payload)`).
- If a query projects to a type that a helper needs as a parameter, use a small private record, not an anonymous type.

## Other

- `using Order = backend.Domain.Orders.Order;` in files that import FastEndpoints, which has its own `Order` type.
- Prefer whole-number arithmetic to `double` casts and `Math.Ceiling` (see `PageInfo`).
- Remove unused `using`s.
- Comments are in English and explain why.
