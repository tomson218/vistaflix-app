import { Navigate, Outlet } from 'react-router';
import { useIsAdmin } from '@/features/auth/hooks/useIsAdmin';
import { HOME_PATH } from '@/shared/constants/routes';

// Renders the nested routes only for admins; other users go to the programme.
// Sits inside ProtectedRoute, so the user is already loaded here.
export const AdminRoute = () => {
	const isAdmin = useIsAdmin();

	if (!isAdmin) {
		return <Navigate to={HOME_PATH} replace />;
	}

	return <Outlet />;
};
