import { axiosInstance } from '@/api/axiosInstance';
import { useMutation } from '@tanstack/react-query';
import type { AuthUser, GoogleLogin } from '../../types/Auth';

export const useGoogleLoginMutation = () => {
	const loginWithGoogle = async (request: GoogleLogin): Promise<AuthUser> => {
		const response = await axiosInstance.post<AuthUser>('/api/v1/auth/google', request);
		return response.data;
	};

	return useMutation({
		mutationFn: loginWithGoogle,
	});
};
