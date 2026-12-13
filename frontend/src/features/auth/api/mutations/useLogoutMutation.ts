import { axiosInstance } from '@/api/axiosInstance';
import { useMutation } from '@tanstack/react-query';

// Ends the session: the backend clears the auth cookies.
export const useLogoutMutation = () => {
	const logout = async () => {
		await axiosInstance.post('/api/v1/auth/logout');
	};

	return useMutation({
		mutationFn: logout,
	});
};
