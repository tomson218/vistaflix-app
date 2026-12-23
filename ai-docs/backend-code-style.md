# Backend code style

## Name every condition

Every part of an `if` is a named variable or a well-named method. Prefer a private helper to a temporary bool:

```csharp
if (!OrderExists(order)) ...
if (HasPaymentFailed(eventType) && IsPending(order)) ...

private static bool IsPending(Order order) => order.Status == OrderStatus.Pending;
```

- Bool names are positive and negated at the call site: `!IsValidToken(...)`, not `IsInvalidToken`.
- In EF queries, split `&&` into chained `.Where(...)` calls.
- Repeated lookups and `??` chains become helpers: `FindByGoogleSubjectAsync(...) ?? FindByEmailAsync(...)`.

## Null checks

Wrap them in a helper with `[NotNullWhen(true)]`, so the compiler knows the value is set and no `!` is needed:

```csharp
private static bool OrderExists([NotNullWhen(true)] Order? order) => order.IsPresent();
```

`IsPresent()`, `IsMissing()` and `IsBlank()` are in `Services/NullCheckExtensions.cs`.

## Other

- Name repeated strings with enums or constants (`SigningKey`, `CreateCheckoutValidator.DuplicateSeatsMessage`).
- A query result that a helper takes as a parameter is a small private record, not an anonymous type.
- Add `using Order = backend.Domain.Orders.Order;` in files that import FastEndpoints, which has its own `Order` type.
- No unused `using`s. Comments are in English and explain why.
- A method's cyclomatic complexity stays at 6 or below: CA1502 fails the build above it (`CodeMetricsConfig.txt`). Split a longer method into named steps, as `OrderPaymentService.ReconcileAsync` does. `bash scripts/complexity-report.sh` lists every method.
