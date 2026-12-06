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

Run `pnpm test`, or `pnpm test:watch` while working. CI runs them too.
