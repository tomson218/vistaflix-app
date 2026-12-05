import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';
import { ME_QUERY_KEY } from '@/features/auth/api/queries/useMeQuery';
import type { AuthUser } from '@/features/auth/types/Auth';

export type RedirectState = { from?: { pathname: string; search?: string } };

const DEFAULT_REDIRECT = '/home';

// After a successful login or sign-up: cache the user so protected routes don't re-check the session,
// then go back to the page that sent the user to log in (or to the home page).
export const useCompleteLogin = () => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const location = useLocation();

	return (user: AuthUser) => {
		queryClient.setQueryData(ME_QUERY_KEY, user);

		const from = (location.state as RedirectState | null)?.from;
		navigate(from ? `${from.pathname}${from.search ?? ''}` : DEFAULT_REDIRECT, { replace: true });
	};
};
