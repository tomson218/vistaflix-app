import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { LOG_OUT_LABEL } from '@/features/auth/constants/authText';
import { useLogoutMutation } from '@/features/auth/api/mutations/useLogoutMutation';
import { cn } from '@/lib/utils';
import { LOGIN_PATH } from '@/shared/constants/routes';

// Logs the user out and goes back to the login page.
export const LogoutButton = ({ className }: { className?: string }) => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const logoutMutation = useLogoutMutation();

	const handleLogOutClick = () => {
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
			className={cn('hover:bg-destructive hover:text-white dark:hover:bg-destructive', className)}
			onClick={handleLogOutClick}
			disabled={logoutMutation.isPending}>
			{logoutMutation.isPending ? <Spinner aria-hidden='true' /> : <LogOut aria-hidden='true' />}
			{LOG_OUT_LABEL}
		</Button>
	);
};
