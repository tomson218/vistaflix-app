import { defineConfig } from '@hey-api/openapi-ts';

// Generates TypeScript types, enums and zod schemas from the backend's OpenAPI spec.
// Refresh openapi.json from a running backend: GET /swagger/v1/swagger.json
export default defineConfig({
	input: './openapi.json',
	output: './src/api/generated',
	plugins: [
		{
			name: '@hey-api/typescript',
			enums: 'javascript',
		},
		'zod',
	],
});
