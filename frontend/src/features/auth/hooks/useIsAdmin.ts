import { useMeQuery } from '@/features/auth/api/queries/useMeQuery';
import { UserRole } from '@/features/auth/types/Auth';

// Whether the logged-in user may use the admin panel. The API checks the role again on every admin request.
export const useIsAdmin = () => {
	const { data: user } = useMeQuery();

	return user?.role === UserRole.ADMIN;
};
