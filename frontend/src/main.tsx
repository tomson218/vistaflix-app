import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/index.css';
import App from '@/App';
import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { ME_QUERY_KEY } from '@/features/auth/api/queries/useMeQuery';
import { configureZodErrorMessages } from '@/shared/schemas/zodErrorMessages';

configureZodErrorMessages();

const MAX_RETRIES = 3;

const isUnauthorized = (error: unknown) => isAxiosError(error) && error.response?.status === 401;

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			// Retrying can't fix an ended session, so 401s fail immediately.
			retry: (failureCount, error) => !isUnauthorized(error) && failureCount < MAX_RETRIES,
		},
	},
	queryCache: new QueryCache({
		onError: (error, query) => {
			// A 401 from a data query means the session has ended (the axios interceptor already tried to refresh it).
			// Re-checking the current user makes ProtectedRoute send the user to the login page.
			const isSessionCheck = query.queryKey[0] === ME_QUERY_KEY[0];

			if (!isSessionCheck && isUnauthorized(error)) {
				void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
			}
		},
	}),
});

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<App />
		</QueryClientProvider>
	</StrictMode>,
);
