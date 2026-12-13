---
name: sync-api-types
description: Refresh frontend/openapi.json from the running backend and regenerate the TypeScript types, enums and zod schemas in frontend/src/api/generated. Use after changing a backend request, response or enum.
---

# Regenerate the frontend API types

The frontend's API types are generated from the backend's OpenAPI spec by `@hey-api/openapi-ts` (`frontend/openapi-ts.config.ts`). Never edit `src/api/generated/` by hand.

1. Make sure the backend is running the latest code (see the `run-app` skill). The spec only exists in the Development environment.
2. Download the spec:
   ```bash
   curl -s http://localhost:5105/swagger/v1/swagger.json -o frontend/openapi.json
   ```
3. Generate:
   ```bash
   cd frontend && pnpm api:generate
   ```
   If the pnpm shim fails on Windows, run `node node_modules/@hey-api/openapi-ts/bin/run.js` instead.
4. Check the diff of `src/api/generated/`. It should only change where the backend changed. A large unrelated diff usually means the backend was running old code.
5. Run the type check (`pnpm build`, or `node node_modules/typescript/bin/tsc -b`) and fix the code that uses the changed types.

Use the generated types, enums and zod schemas in feature code. Add a hand-written type only when the generated output doesn't cover the case, and put it in `features/<feature>/types/`.
