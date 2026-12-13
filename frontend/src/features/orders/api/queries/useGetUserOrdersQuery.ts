import { axiosInstance } from '@/api/axiosInstance';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { User } from '@/features/users/types/User';
import type { UserOrdersQuery, UserOrdersResponse } from '@/features/orders/types/Order';

// One page of a user's orders, newest first.
export const useGetUserOrdersQuery = (id: User['id'], query: UserOrdersQuery) => {
	const getUserOrders = async (): Promise<UserOrdersResponse> => {
		const response = await axiosInstance.get<UserOrdersResponse>(`/api/v1/orders/users/${id}`, { params: query });
		return response.data;
	};

	return useQuery({
		queryKey: ['userOrders', id, query],
		queryFn: getUserOrders,
		enabled: !!id,
		placeholderData: keepPreviousData,
	});
};
