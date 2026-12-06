# Frontend

React 19, Vite, TypeScript, TanStack Query, react-hook-form with zod, Tailwind 4 and shadcn/ui (on Base UI). The code style is in [frontend-code-style.md](frontend-code-style.md).

## Layout

| Folder | Contents |
| --- | --- |
| `src/features/<feature>/` | `api/queries`, `api/mutations`, `components/`, `hooks/`, `types/`, `schemas/` |
| `src/routes/<Page>/index.tsx` | Pages, wired up in `App.tsx` |
| `src/shared/` | Code used by several features: components, hooks, utils, constants, types |
| `src/components/ui/` | shadcn primitives, added with `npx shadcn add <name>`. No app logic here. |
| `src/api/generated/` | Types, enums and zod schemas generated from the OpenAPI spec. Never edit by hand. |

## API

- Use `axiosInstance` (`src/axiosInstance.ts`). It sends cookies and the CSRF header, and refreshes the session on a 401.
- Reads are queries in `api/queries/`. Writes are mutations in `api/mutations/`.
- Use the generated types first. A hand-written type is only for what the spec doesn't cover, such as form-only schemas. After a backend change, run the `sync-api-types` skill.
- Prices arrive in grosze. Divide by 100 to display them.

## Tests

- Vitest, with Testing Library for components. Tests sit next to the code they test: `getPageItems.ts` → `getPageItems.test.ts`.
- Tests run in Node. A component test starts with `// @vitest-environment jsdom`.
- Every test reads arrange → act → assert: `const result = ...`, `const expected = ...`, then `expect(result).toBe(expected)`. A matcher like `toBeDisabled()` needs no `expected`.
- Run with `pnpm test`, or `pnpm test:watch` while working.

## Routing

- Paths come from `src/shared/constants/routes.ts`. Never hard-code them.

## UI

- Use shadcn components (`Button`, `Card`, `Pagination`…) instead of raw elements or home-made versions.
- Wrap a primitive in `src/shared/components/` when it needs app logic, as `shared/components/Pagination` does.
- All UI text is in English.
