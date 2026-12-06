# Frontend code style

Formatting follows `frontend/.prettierrc.json`: tabs, single quotes, 120 columns, no parentheses around a single arrow parameter.

## Name every condition

```tsx
// No
if (totalPages > 1 && page < totalPages)

// Yes
const hasSeveralPages = totalPages > 1;
const isLastPage = page >= totalPages;

if (hasSeveralPages && !isLastPage)
```

The same applies to ternaries and JSX conditions that combine several checks. Bool names start with `is`, `has` or `can`, and are positive.

## Components

- Extract a component only if it is reused, has its own logic or state, or is a named UI piece (`SeatMap`, `TicketStub`). A `<li>` around one card stays inline.
- No pass-through chains, where one component only forwards the same props to the next.
- One folder per component, named after it. Its private sub-parts go inside: `booking/components/SeatMap/SeatRow.tsx`.

## Types and schemas

- Use the generated types from `src/api/generated/` first.
- Hand-written types go in `features/<feature>/types/`, and zod schemas in `features/<feature>/schemas/`. Never put them inline in a component.

## Arrays

- Copy instead of mutating: `toSorted`, `toReversed`, `filter`, `flatMap`, not `sort`, `reverse` or `push` loops.
- No `_` placeholder parameters. Write `range(n).map(index => ...)` (`shared/utils/range.ts`), not `Array.from({ length: n }, (_, i) => ...)`.

## Other

- Comments are in English and explain why.
- Accessible names: label icon-only buttons, and use `aria-current` for the current page.
