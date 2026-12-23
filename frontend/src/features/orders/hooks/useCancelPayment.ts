import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useCancelPaymentQuery } from '@/features/orders/api/queries/useCancelPaymentQuery';
import { OrderStatus, type Order } from '@/features/orders/types/Order';

// Cancels the order's payment and, once its seats are released, refreshes them in the seat picker.
// A null order id (missing or invalid in the URL) sends nothing.
export const useCancelPayment = (orderId: Order['id'] | null) => {
	const cancelQuery = useCancelPaymentQuery(orderId ?? 0);
	const queryClient = useQueryClient();

	const hasReleasedSeats = cancelQuery.data?.status === OrderStatus.EXPIRED;

	// The released seats are free again in the seat picker.
	useEffect(() => {
		if (!hasReleasedSeats) return;

		void queryClient.invalidateQueries({ queryKey: ['movieScreeningSeats'] });
	}, [hasReleasedSeats, queryClient]);

	return cancelQuery;
};
