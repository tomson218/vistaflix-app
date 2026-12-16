# Frontend

React 19, Vite, TypeScript, TanStack Query, react-hook-form with zod, Tailwind 4 and shadcn/ui. See also [frontend-code-style.md](frontend-code-style.md) and [frontend-tests.md](frontend-tests.md).

## Layout

| Folder | Contents |
| --- | --- |
| `src/features/<feature>/` | `api/queries`, `api/mutations`, `components/`, `hooks/`, `types/`, `schemas/` |
| `src/routes/<Page>/index.tsx` | Pages, wired up in `App.tsx` |
| `src/shared/` | Code used by several features |
| `src/components/ui/` | shadcn primitives, with no app logic |
| `src/api/axiosInstance.ts` | The HTTP client every query and mutation uses |
| `src/api/generated/` | Types and schemas generated from OpenAPI; never edit |

To add a page, use the `add-page` skill.

## API

- Call the API through `axiosInstance` (`@/api/axiosInstance`). It sends cookies and the CSRF header, and refreshes the session on a 401.
- Use generated types first. After a backend change, run the `sync-api-types` skill.
- Prices arrive in grosze; divide by 100 to show them.

## UI

- Paths come from `shared/constants/routes.ts`.
- Use shadcn components (`Button`, `Card`, `Pagination`…). Wrap one in `shared/components/` when it needs app logic.
- All UI text is in English.
- The programme's header (`AppHeader`) and the account pages (`AccountPageNav`) show the account links and Log out in a row from the `md` breakpoint up, and behind a hamburger button (`MobileMenu`) below it. All take the links from `useAccountLinks()`, so a new account page goes there once. Menus list every page, the current one included: `NavButtonLink` highlights it and sets `aria-current="page"`.

## Admin panel

- `/admin/movies` and `/admin/screenings`, behind `AdminRoute` (inside `ProtectedRoute`). `useIsAdmin()` reads the role from `/auth/me`; the API checks it again.
- Add and edit happen in dialogs (`MovieFormDialog`, `ScreeningFormDialog`), deleting asks in `ConfirmDeleteDialog`.
- Form schemas extend the generated zod schemas. Prices are typed in złoty and sent in grosze; the start time is typed in the admin's time zone and sent in UTC.
