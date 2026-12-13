import { defineConfig } from 'cypress';

// End-to-end tests against the running app: the frontend (pnpm dev) and the API (dotnet run), both in Development.
export default defineConfig({
	e2e: {
		baseUrl: 'http://localhost:5173',
		specPattern: 'cypress/e2e/**/*.cy.ts',
		supportFile: 'cypress/support/e2e.ts',
		expose: {
			// The tests create their own users, films and screenings through the API.
			apiUrl: 'http://localhost:5105',
			// The admin the API seeds in Development (backend/Domain/DevelopmentDataSeeder.cs).
			adminEmail: 'admin@vistaflix.local',
			adminPassword: 'Admin123!',
		},
		video: false,
	},
});
