import { axiosInstance } from '@/api/axiosInstance';
import { useQuery } from '@tanstack/react-query';
import type { AuthUser } from '../../types/Auth';

export const ME_QUERY_KEY = ['me'] as const;

// The currently logged-in user. A 401 error means nobody is logged in.
export const useMeQuery = () => {
	const getMe = async (): Promise<AuthUser> => {
		const response = await axiosInstance.get<AuthUser>('/api/v1/auth/me');
		return response.data;
	};

	return useQuery({
		queryKey: ME_QUERY_KEY,
		queryFn: getMe,
		// A 401 is an answer, not a failure worth retrying (the axios interceptor already tried a session refresh).
		retry: false,
		staleTime: 5 * 60 * 1000,
	});
};
