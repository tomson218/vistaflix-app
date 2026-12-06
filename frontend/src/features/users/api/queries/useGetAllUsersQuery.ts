import { axiosInstance } from '@/api/axiosInstance';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { UsersQuery, UsersResponse } from '@/features/users/types/User';

// One page of all users (admins only).
export const useGetAllUsersQuery = (query: UsersQuery) => {
	const getAllUsers = async (): Promise<UsersResponse> => {
		const response = await axiosInstance.get<UsersResponse>('/api/v1/users', { params: query });
		return response.data;
	};

	return useQuery({
		queryKey: ['users', query],
		queryFn: getAllUsers,
		placeholderData: keepPreviousData,
	});
};
