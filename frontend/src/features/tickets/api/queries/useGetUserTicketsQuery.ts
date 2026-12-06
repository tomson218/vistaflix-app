import { axiosInstance } from '@/api/axiosInstance';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { User } from '@/features/users/types/User';
import type { UserTicketsQuery, UserTicketsResponse } from '@/features/tickets/types/Ticket';

// One page of a user's tickets with their screening and movie, optionally only upcoming/past or from one order.
export const useGetUserTicketsQuery = (id: User['id'], query: UserTicketsQuery) => {
	const getUserTickets = async (): Promise<UserTicketsResponse> => {
		const response = await axiosInstance.get<UserTicketsResponse>(`/api/v1/tickets/users/${id}`, { params: query });
		return response.data;
	};

	return useQuery({
		queryKey: ['userTickets', id, query],
		queryFn: getUserTickets,
		enabled: !!id,
		placeholderData: keepPreviousData,
	});
};
