import { QueryCache, QueryClient } from '@tanstack/react-query';
import { ME_QUERY_KEY } from '@/features/auth/api/queries/useMeQuery';
import { HTTP_UNAUTHORIZED, getResponseStatus } from '@/shared/utils/httpErrors';

const MAX_RETRIES = 3;

const isUnauthorized = (error: unknown) => {
	const responseStatus = getResponseStatus(error);
	return responseStatus === HTTP_UNAUTHORIZED;
};

// The app's TanStack Query client. A function, so every integration test gets its own empty cache.
export const createQueryClient = () => {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				// Retrying can't fix an ended session, so 401s fail immediately.
				retry: (failureCount, error) => {
					const isSessionEnded = isUnauthorized(error);
					const hasRetriesLeft = failureCount < MAX_RETRIES;

					return !isSessionEnded && hasRetriesLeft;
				},
			},
		},
		queryCache: new QueryCache({
			onError: (error, query) => {
				// A 401 from a data query means the session has ended (the axios interceptor already tried to refresh it).
				// Re-checking the current user makes ProtectedRoute send the user to the login page.
				const isSessionCheck = query.queryKey[0] === ME_QUERY_KEY[0];
				const isSessionEnded = isUnauthorized(error);

				if (!isSessionCheck && isSessionEnded) {
					void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
				}
			},
		}),
	});

	return queryClient;
};
