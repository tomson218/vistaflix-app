import { axiosInstance } from '@/api/axiosInstance';
import type { User } from '@/features/users/types/User';
import { useQuery } from '@tanstack/react-query';

export const useGetUserByIdQuery = (id: User['id']) => {
	const getUserById = async (): Promise<User> => {
		const response = await axiosInstance.get<User>(`/api/v1/users/${id}`);
		const data = response.data;
		return data;
	};

	return useQuery({
		queryKey: [`userId`, id],
		queryFn: getUserById,
		enabled: !!id,
	});
};
