import { Navigate, Outlet, useLocation } from 'react-router';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useMeQuery } from '@/features/auth/api/queries/useMeQuery';
import type { RedirectState } from '@/features/auth/hooks/useCompleteLogin';
import { HTTP_UNAUTHORIZED, getResponseStatus } from '@/shared/utils/httpErrors';
import { LOGIN_PATH } from '@/shared/constants/routes';

// Renders the nested routes only for a logged-in user; everyone else is sent to the login page,
// which returns them here after logging in.
export const ProtectedRoute = () => {
	const location = useLocation();
	const { data: user, isPending, error, refetch } = useMeQuery();

	if (isPending) {
		return (
			<main aria-busy='true' className='flex min-h-screen items-center justify-center'>
				<Spinner className='size-8 text-primary' />
			</main>
		);
	}

	// Checked before `user`: after the session ends, a failed re-check still keeps the previously cached user.
	const responseStatus = getResponseStatus(error);
	const isSessionEnded = responseStatus === HTTP_UNAUTHORIZED;

	if (isSessionEnded) {
		const state: RedirectState = { from: { pathname: location.pathname, search: location.search } };
		return <Navigate to={LOGIN_PATH} replace state={state} />;
	}

	if (user) {
		return <Outlet />;
	}

	// Anything other than 401 (e.g. the API is down) shouldn't log the user out.
	return (
		<main className='flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center'>
			<h1 className='text-xl font-semibold'>We couldn&apos;t check your session</h1>
			<p className='text-sm text-muted-foreground'>Please check your connection and try again.</p>
			<Button onClick={() => refetch()}>Try again</Button>
		</main>
	);
};
