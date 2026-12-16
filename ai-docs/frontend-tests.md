# Frontend tests

Vitest tests next to the code they test (`getPageItems.ts` → `getPageItems.test.ts`), with Testing Library for components. For step-by-step help, use the `write-tests` skill.

## Shape

```ts
const result = describeItems(getPageItems(5, 10));

const expected = '1 … 4 5 6 … 10';
expect(result).toBe(expected);
```

- **Order:** arrange, act into `result`, then assert against `expected`. A matcher like `toBeDisabled()` needs only `result`.
- **One behaviour per test.** Import `describe`, `it`, `expect` and `vi` from `vitest`.
- **No copied strings.** Import the code's constants (`PASSWORDS_DO_NOT_MATCH_MESSAGE`, `pageLabel(2)`). Only formatted output, such as dates, stays a literal.

## Tips

- **Environment:** tests run in Node. A component test starts with `// @vitest-environment jsdom`, finds elements by role and name, and clicks with `userEvent`.
- **API errors:** build a real `AxiosError` instead of mocking axios.
- **Dates:** build them from local parts, `new Date(2026, 11, 5)`, so they pass in any time zone.

## Run

Run `pnpm test` (unit and integration tests), or `pnpm test:watch` while working. CI runs them too.

`pnpm test:coverage` also measures coverage and fails below 80% of the lines and statements (thresholds in `vite.config.ts`; generated API code and the shadcn primitives in `components/ui` are left out). CI runs this one. The report is in `coverage/index.html`.

## Integration tests

`*.integration.test.tsx` next to the page a flow starts from (`routes/SeatPicker/SeatPicker.integration.test.tsx`). They render the whole app with `renderApp(url)`: the real routes, route guards, axios interceptors and the same TanStack Query client as `main.tsx`. Only the server is fake: [MSW](https://mswjs.io) answers the requests.

```tsx
// @vitest-environment jsdom
setupMockApi();

it('disables the seats someone else has taken', async () => {
	server.use(
		loggedInAs(customer),
		http.get(apiUrl(`/api/v1/movieScreenings/${screening.id}/seats`), () => HttpResponse.json({ takenSeats: ['D6'] })),
	);
	renderApp(seatPickerPath(screening.id));

	const result = await screen.findByRole('button', { name: seatButtonLabel('D', 6, true) });
	expect(result).toBeDisabled();
});
```

- **Fake API** (`src/test/mockApi.ts`): `setupMockApi()` once per file. By default nobody is logged in; `loggedInAs(user)` changes that. Add each test's answers with `server.use(...)`, at `apiUrl(path)`. A request without a handler fails the test.
- **Data** (`src/test/fixtures.ts`): `customer`, `admin`, `movie`, `screening`, typed with the generated API types; `pageOf(items)` for list answers.
- **Where the app went:** `renderApp` returns `user` (userEvent) and `pathname()` / `search()`. Compare with the route constants (`HOME_PATH`, `orderSummaryPath(id)`) inside `waitFor`.
- **CSRF:** check state-changing requests with `hasCsrfToken(request)`, as the API does.
- **Address:** the fake API runs on jsdom's own origin (`test.env` in `vite.config.ts`); a cross-origin address makes jsdom block the answers.

## Query hook tests

Each TanStack Query hook gets `<hook>.test.tsx` next to it (`useMeQuery.test.tsx`). `renderQueryHook(() => useHook(...))` renders it with the app's `createQueryClient()` (same retries and session handling) and an empty cache; MSW answers its requests, as in the integration tests.

```tsx
it('marks the screening lists as out of date after deleting', async () => {
	server.use(http.delete(screeningUrl, () => new HttpResponse(null, { status: HTTP_NO_CONTENT })));
	const { result, queryClient } = renderQueryHook(() => useDeleteScreeningMutation());
	queryClient.setQueryData(screeningsKey, pageOf([screening]));

	await result.current.mutateAsync(screening.id);

	const isScreeningListOutOfDate = queryClient.getQueryState(screeningsKey)?.isInvalidated;
	expect(isScreeningListOutOfDate).toBe(true);
});
```

- **Test what the hook adds** over a plain request: the URL and parameters it sends, `enabled`, polling, which cache entries a mutation invalidates, how it handles 401 and 409.
- **Queries:** `await waitFor(() => expect(result.current.data).toEqual(expected))`. **Mutations:** `await result.current.mutateAsync(input)`.
- **Cache:** fill it with `queryClient.setQueryData(key, data)` and check it with `getQueryData` or `getQueryState(key)?.isInvalidated`.
- **What was sent:** capture it in the handler (`await request.json()`, `new URL(request.url).searchParams`), and check `hasCsrfToken(request)` on state-changing requests.

## End-to-end tests (Cypress)

`frontend/cypress/e2e/*.cy.ts` click through the real app in a browser: the API (`dotnet run --launch-profile http`, Development) and the frontend (`pnpm dev`) must be running. Run `pnpm e2e`, or `pnpm e2e:open` to watch them.

- **Data:** each spec makes its own through the API with `cypress/support/api.ts`: `newCustomer()` + `registerByApi()`, `createScreeningByApi()` (a film with a screening tomorrow evening), and deletes it in `after` with `deleteMovieByApi()`. Names carry `uniqueSuffix()`, so runs never clash. Test customers stay, as the API can't delete users.
- **Logging in:** `logInAs(credentials)` logs in through the API and caches the cookies with `cy.session`; only the auth spec types into the login form. `ADMIN` is the admin the API seeds in Development.
- **No copied strings:** specs import the app's constants through `@/` (field ids from `LOGIN_FIELDS` or `MOVIE_TEXT_FIELDS`, labels like `ADD_FILM_LABEL`, paths like `programmeDayPath(day)`). Find a field by its id (`cy.get(`#${id}`)`) and a button by its label (`cy.contains('button', LABEL)`).
- **Prices:** `Intl` puts a no-break space before "zł", while `cy.contains` compares plain spaces, so replace `\s` with a space first.
- **Stripe:** the specs stop at the "Pay" button and never open Stripe's page.
- **Cypress 16:** settings for the specs are under `expose` in `cypress.config.ts`, read with `Cypress.expose()` (`Cypress.env()` was removed).
- **Windows, Git Bash:** Cypress needs `C:\Windows\System32` and its `WindowsPowerShell\v1.0` folder on `PATH`.
