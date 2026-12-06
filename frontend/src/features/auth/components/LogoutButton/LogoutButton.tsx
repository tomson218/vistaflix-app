import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useLogoutMutation } from '@/features/auth/api/mutations/useLogoutMutation';
import { LOGIN_PATH } from '@/shared/constants/routes';

// Logs the user out and goes back to the login page.
export const LogoutButton = () => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const logoutMutation = useLogoutMutation();

	const handleLogoutClick = () => {
		logoutMutation.mutate(undefined, {
			// Even if the request fails, nothing of this user's should stay on screen.
			onSettled: () => {
				queryClient.clear();
				void navigate(LOGIN_PATH, { replace: true });
			},
		});
	};

	return (
		<Button
			variant='destructive'
			size='sm'
			// Soft red at rest, solid red on hover: leaving is one click away, but clearly marked.
			className='hover:bg-destructive hover:text-white dark:hover:bg-destructive'
			onClick={handleLogoutClick}
			disabled={logoutMutation.isPending}>
			{logoutMutation.isPending ? <Spinner aria-hidden='true' /> : <LogOut aria-hidden='true' />}
			Log out
		</Button>
	);
};
