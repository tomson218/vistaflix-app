import { axiosInstance } from '@/api/axiosInstance';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { TicketsQuery, TicketsResponse } from '@/features/tickets/types/Ticket';

// One page of all tickets (admins only).
export const useGetAllTicketsQuery = (query: TicketsQuery) => {
	const getAllTickets = async (): Promise<TicketsResponse> => {
		const response = await axiosInstance.get<TicketsResponse>('/api/v1/tickets', { params: query });
		return response.data;
	};

	return useQuery({
		queryKey: ['tickets', query],
		queryFn: getAllTickets,
		placeholderData: keepPreviousData,
	});
};
