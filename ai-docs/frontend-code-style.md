# Frontend code style

Prettier (`frontend/.prettierrc.json`): tabs, single quotes, 120 columns. Run `pnpm format`; generated files are in `.prettierignore`.

## Name every condition

```tsx
const hasSeveralPages = totalPages > 1;
const isLastPage = page >= totalPages;

if (hasSeveralPages && !isLastPage)
```

The same goes for ternaries and JSX conditions. Bool names start with `is`, `has` or `can` and are positive.

## Event handlers

A function passed to an event is named `handle` + what it does + the event: `handleToggleSeatClick`, `handleGoToOrderSummaryClick`, `handleSaveMovieSubmit`. Say the action, not only the thing clicked: `handleToggleSeatClick`, not `handleSeatClick`. Props keep the `on` prefix and name the event too (`onEditClick`, `onPageChange`).

## Components

- Extract a component only if it is reused, has its own logic, or is a named UI piece (`SeatMap`). No wrappers that only pass props on.
- One folder per component, with its private parts inside: `SeatMap/SeatRow.tsx`.
- Props types are written inline in the signature, not as a named `XxxProps` type: `({ to, label }: { to: string; label: string })`, `({ name }: Pick<MovieScreening, 'name'>)`.

## Types

- Use generated types first. A prop or parameter that carries a model field takes its type from the model, never a bare `string`, `number` or `boolean`:

  ```tsx
  // Good
  ({ originalLanguage }: { originalLanguage?: Movie['originalLanguage'] })
  ({ orderId }: { orderId: Order['id'] })

  // Bad
  ({ originalLanguage }: { originalLanguage?: string })
  ```

- Plain types stay only where no model field fits: computed values (`total`), UI text (`title`, `label`), UI state (`isPast`).
- Literal unions beat `string` (`label: 'Name' | 'E-mail' | 'Phone'`).
- Hand-written types go in `features/<feature>/types/`, zod schemas in `features/<feature>/schemas/`.

## Arrays

- Repeated elements of the same kind come from an array of objects and one `.map` (`LOGIN_FIELDS`, `REGISTER_ACCOUNT_FIELDS` with `<FormField>`), kept in `features/<feature>/constants/`.
- Copy, don't mutate: `toSorted`, `toReversed`, `filter`, `flatMap`.
- No `_` parameters: `range(n).map(index => ...)`.

## Other

- Name repeated strings as constants (`SERVER_ERROR_FIELD`, `pageLabel(n)`).
- Icon-only buttons need an accessible name. Comments are in English and explain why.
