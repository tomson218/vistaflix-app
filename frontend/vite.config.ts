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
	},
});
