import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, type Location } from 'react-router';
import { AppRoutes } from '@/AppRoutes';
import { createQueryClient } from '@/api/queryClient';
import { installBrowserApis } from '@/test/browserApis';
import { LocationSpy } from '@/test/LocationSpy';

installBrowserApis();

// Renders the whole app at the given URL, with the same QueryClient setup as main.tsx and a fresh cache.
export const renderApp = (url: string) => {
	let currentLocation: Location | undefined;
	const handleLocationChange = (location: Location) => {
		currentLocation = location;
	};

	render(
		<QueryClientProvider client={createQueryClient()}>
			<MemoryRouter initialEntries={[url]}>
				<AppRoutes />
				<LocationSpy onLocationChange={handleLocationChange} />
			</MemoryRouter>
		</QueryClientProvider>,
	);

	return {
		user: userEvent.setup(),
		pathname: () => currentLocation?.pathname,
		search: () => currentLocation?.search,
	};
};
