---
name: check-style
description: Check the current changes (git diff) against the VistaFlix code style and report every violation with its file and line. Use before finishing a change, before a commit, or when asked to check, review or clean up code style.
---

# Check the code style of the current changes

The rules are in `ai-docs/backend-code-style.md` and `ai-docs/frontend-code-style.md`. This skill checks a diff against them.

## 1. Collect the changes

```bash
git diff HEAD --name-only        # changed files, staged or not
git ls-files --others --exclude-standard   # new files
```

Check only changed and new lines, plus the code around them that they depend on. Skip `src/components/ui/` (shadcn), `src/api/generated/`, `Migrations/`, `bin/` and `obj/`.

## 2. Check

### Both sides
- [ ] **Every condition is named.** Each part of an `if`, ternary or `return a && b` is a named variable or a well-named method. Calls like `x.IsMissing()` or `User.CanAccessDataOf(id)` should be wrapped in a domain-named helper (`OrderExists(order)`, `CanAccessOrder(order)`).
- [ ] **Bool names are positive**, negated at the call site with `!`: `!IsValidToken(...)`, never `IsInvalidToken`.
- [ ] **No temporary bool variable** where a helper method reads better.
- [ ] **Comments are in English** and say why, not what.
- [ ] **No leftover debug code**: `console.log`, commented-out code, `TODO`s without context.

### Backend (C#)
- [ ] A null-check helper has `[NotNullWhen(true)]` and uses `IsPresent()` / `IsBlank()`, with no `!` (null-forgiving) after it.
- [ ] Repeated lookups and `??` fallback chains are named helpers.
- [ ] EF queries split `&&` into chained `.Where(...)` calls.
- [ ] Ids are `int` with a `GreaterThan(0)` rule. Money is `int` grosze. No `uint`, no `decimal`.
- [ ] Responses are records, never EF entities.
- [ ] Configuration keys go through enums or constants (`SigningKey`), not repeated strings.
- [ ] No unused `using`s.

### Frontend (TS/TSX)
- [ ] **No `_` parameters**: use `range(n).map(index => ...)`.
- [ ] **No mutating array methods**: `toSorted`, `toReversed`, `filter` and `flatMap`, not `sort`, `reverse` or `push` loops.
- [ ] **Generated API types first.** Hand-written types are in `features/<feature>/types/` and zod schemas in `features/<feature>/schemas/`, never inline.
- [ ] **Components follow the extraction rule**: reused, has logic, or a named UI piece. One folder per component. No single-use wrappers or pass-through chains.
- [ ] **shadcn components and `<Button>`** are used, not raw `<button>` or home-made versions. Paths come from `shared/constants/routes.ts`.
- [ ] **UI text is in English.** Icon-only buttons have an accessible name.

### Tests
- [ ] Each test has `result` (and `expected` when comparing values) and one behaviour.
- [ ] Tests don't copy messages, labels or URLs from the code. They use the code's constants.
- [ ] Strings the code compares or shows in several places (config keys, messages, aria-labels, form error slots) are named constants or enums.

## 3. Report

Don't fix silently. List each finding as:

```
backend/Features/Orders/GetOrder/GetOrderEndpoint.cs:31: bare `order.IsMissing()` in the if → wrap in `OrderExists(order)` with [NotNullWhen(true)]
```

Group the findings by file, most important first, and end with the count. If there are none, say so plainly. Fix them only when the user asks; then re-run the build or tests that cover the changed files.
