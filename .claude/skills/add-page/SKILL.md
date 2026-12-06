---
name: add-page
description: Add a new page to the VistaFlix frontend - route, path constant, data hook, components and navigation - in the project's structure, then check it in the browser. Use when asked to add a page, screen or view.
---

# Add a frontend page

Follow `ai-docs/frontend.md` and `ai-docs/frontend-code-style.md`. If the page needs a new API route, use the `add-endpoint` skill first, then `sync-api-types`.

## 1. Path

Add the path to `src/shared/constants/routes.ts`. Never hard-code a path anywhere else.

```ts
export const ACCOUNT_PATH = '/account';
// With a parameter:
export const seatPickerPath = (screeningId: number) => `/seat-picker/${screeningId}`;
```

## 2. Route

In `src/App.tsx`, import the page and add a `<Route>`. Pages that need a logged-in user go inside `<Route element={<ProtectedRoute />}>`. Only login, register and 404 are outside it.

## 3. Data

- **Reads:** `features/<feature>/api/queries/use<Thing>Query.ts`. Use `axiosInstance` and generated types (re-exported from `features/<feature>/types/`). Add `enabled: !!id` when the id may not be known yet. Use `placeholderData: keepPreviousData` for paged lists.
- **Writes:** `features/<feature>/api/mutations/use<Action>Mutation.ts`. Invalidate the queries it affects in `onSuccess`.
- **Route params:** validate them with a zod schema in `features/<feature>/schemas/` (like `screeningIdParamSchema`).
- **Page numbers:** read them with `usePageParam` and use `DEFAULT_PAGE_SIZE`.

## 4. Page file

`src/routes/<PageName>/index.tsx` with a default export. Use this structure:

```tsx
const UserAccount = () => {
	const userQuery = useGetUserByIdQuery(id);

	if (userQuery.isPending) {
		return <PageLoading />;
	}

	if (userQuery.isError) {
		return <PageError message="We couldn't load your account. Please try again later." />;
	}

	return (
		<main className='container mx-auto max-w-3xl space-y-8 px-4 py-6'>
			<PageTitle title='My account' description='Your contact details.' />
			<ProfileDetails user={userQuery.data} />
		</main>
	);
};

export default UserAccount;
```

- **Shared pieces:** `PageLoading`, `PageError`, `PageTitle` and `Pagination` from `src/shared/components/`. Account pages also use `AccountPageNav`.
- **Semantic elements**: `main`, `section`, `ul`/`li`, `dl` rather than `div`.
- **Text:** all of it in English.

## 5. Components

- Put them in `features/<feature>/components/<Component>/<Component>.tsx`, with private sub-parts in the same folder.
- Extract a component only if it is reused, has its own logic, or is a named UI piece. Otherwise keep the markup in the page.
- Use shadcn components (`Button`, `Card`, `Badge`...). Add a missing one with `npx shadcn add <name>`, and refuse its offer to overwrite existing files.
- Name every condition, and use no `_` parameters.

## 6. Navigation

Link the page where users will look for it: `AccountNav` in the header for account pages, `AccountPageNav` links on the related pages, or a link from the page it continues. Use `<Link to={PATH}>` with the constant from step 1.

## 7. Check

1. `node node_modules/typescript/bin/tsc -b`, ESLint and Prettier (`pnpm format:check`).
2. If the page has logic (helpers, schemas, a component with conditions), add tests with the `write-tests` skill.
3. Open the page with `run-app`: log in, go to the new path, check loading, error and empty states where you can, take a screenshot and look at it.
4. Run the `check-style` skill on the diff.
