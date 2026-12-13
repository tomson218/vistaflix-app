import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import { createQueryClient } from '@/api/queryClient';

// Renders one TanStack Query hook with the app's QueryClient setup (retries, session handling) and an empty cache.
// The returned queryClient lets a test fill the cache first or check what the hook changed in it.
export const renderQueryHook = <Result,>(hook: () => Result) => {
	const queryClient = createQueryClient();
	const wrapper = ({ children }: { children: ReactNode }) => (
		<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
	);

	const { result } = renderHook(hook, { wrapper });

	return { result, queryClient };
};
