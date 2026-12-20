import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
	// src/components/ui contains generated shadcn components, src/api/generated the OpenAPI output.
	globalIgnores(['dist', 'coverage', 'src/components/ui', 'src/api/generated']),
	{
		files: ['**/*.{ts,tsx}'],
		extends: [
			js.configs.recommended,
			tseslint.configs.recommended,
			reactHooks.configs.flat.recommended,
			reactRefresh.configs.vite,
		],
		languageOptions: {
			globals: globals.browser,
		},
		rules: {
			eqeqeq: 'error',
			// Cyclomatic complexity limit; the backend's is stricter (6, backend/CodeMetricsConfig.txt).
			// scripts/complexity-report.sh reports the actual values.
			complexity: ['error', 15],
			'prefer-const': 'error',
			'no-console': 'warn',
			'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
			'@typescript-eslint/consistent-type-imports': 'error',
			'no-restricted-syntax': [
				'warn',
				{
					selector: "JSXOpeningElement[name.name='div']",
					message:
						'Prefer semantic HTML5 elements (main, section, article, header, footer, nav, aside, ul/li) over <div>.',
				},
			],
		},
	},
]);
