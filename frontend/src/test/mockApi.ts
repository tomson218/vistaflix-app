import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll } from 'vitest';
import type { AuthUser } from '@/features/auth/types/Auth';
import type { PageInfo } from '@/api/generated';
import { HTTP_UNAUTHORIZED } from '@/shared/utils/httpErrors';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination';

// A fake API on the network level (Mock Service Worker): the app's axios, interceptors and
// TanStack Query all run for real, only the server's answers come from the handlers below.

// The axios instance's base URL (see vite.config.ts), which every handler URL starts with.
export const apiUrl = (path: string) => `${import.meta.env.VITE_API_BASE_URL}${path}`;

export const CSRF_TOKEN = 'integration-test-csrf-token';
const CSRF_HEADER = 'X-CSRF-Token';

const unauthorized = () => new HttpResponse(null, { status: HTTP_UNAUTHORIZED });

// By default nobody is logged in: /me answers 401 and the session can't be refreshed.
export const server = setupServer(
	http.get(apiUrl('/api/v1/auth/csrf'), () => HttpResponse.json({ token: CSRF_TOKEN })),
	http.get(apiUrl('/api/v1/auth/me'), unauthorized),
	http.post(apiUrl('/api/v1/auth/refresh'), unauthorized),
);

// Starts the fake API for one test file; each test's own handlers are removed after it.
export const setupMockApi = () => {
	// A request without a handler fails the test, so no call goes unnoticed.
	beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
	afterEach(() => server.resetHandlers());
	afterAll(() => server.close());
};

// The session check answers with this user, as after logging in.
export const loggedInAs = (user: AuthUser) => http.get(apiUrl('/api/v1/auth/me'), () => HttpResponse.json(user));

// Whether a state-changing request carries the CSRF token, as the API demands.
export const hasCsrfToken = (request: Request) => request.headers.get(CSRF_HEADER) === CSRF_TOKEN;

// A one-page list response.
export const pageOf = <T>(items: T[]): { items: T[]; pageInfo: PageInfo } => ({
	items,
	pageInfo: { page: 1, pageSize: DEFAULT_PAGE_SIZE, totalCount: items.length, totalPages: 1 },
});
