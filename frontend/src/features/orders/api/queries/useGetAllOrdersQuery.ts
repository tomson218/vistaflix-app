import { axiosInstance } from '@/api/axiosInstance';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { OrdersQuery, OrdersResponse } from '@/features/orders/types/Order';

// One page of all orders, newest first (admins only).
export const useGetAllOrdersQuery = (query: OrdersQuery) => {
	const getAllOrders = async (): Promise<OrdersResponse> => {
		const response = await axiosInstance.get<OrdersResponse>('/api/v1/orders', { params: query });
		return response.data;
	};

	return useQuery({
		queryKey: ['orders', query],
		queryFn: getAllOrders,
		placeholderData: keepPreviousData,
	});
};
