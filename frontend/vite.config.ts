/// <reference types="vitest/config" />
import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss()],
	resolve: {
		alias: {
			'@': path.resolve(import.meta.dirname, './src'),
		},
	},
	test: {
		// Plain Node by default; component tests switch to a browser-like DOM with `@vitest-environment jsdom`.
		environment: 'node',
		setupFiles: ['./src/test/setup.ts'],
		// The fake API of the integration tests (src/test/mockApi.ts) answers on this address. It is jsdom's own
		// page origin: a cross-origin address would make jsdom block the mocked answers (CORS) as a network error.
		env: { VITE_API_BASE_URL: 'http://localhost:3000' },
		// `pnpm test:coverage` (and CI) fails when coverage of our own code drops below 80%.
		coverage: {
			provider: 'v8',
			include: ['src/**/*.{ts,tsx}'],
			exclude: [
				// Generated from the OpenAPI spec, and copied in from shadcn/ui.
				'src/api/generated/**',
				'src/components/ui/**',
				// Test helpers and the tests themselves.
				'src/test/**',
				'**/*.test.{ts,tsx}',
				'**/*.d.ts',
			],
			reporter: ['text-summary', 'html', 'json-summary'],
			thresholds: { lines: 80, statements: 80 },
		},
	},
});
