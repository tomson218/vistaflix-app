import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useConfirmPaymentQuery } from '@/features/orders/api/queries/useConfirmPaymentQuery';
import { OrderStatus, type Order } from '@/features/orders/types/Order';

// Confirms the order's payment and, once it is paid, refreshes the lists that now include it.
// A null order id (missing or invalid in the URL) sends nothing.
export const useConfirmPayment = (orderId: Order['id'] | null) => {
	const paymentQuery = useConfirmPaymentQuery(orderId ?? 0);
	const queryClient = useQueryClient();

	const status = paymentQuery.data?.status;
	const isPaid = status === OrderStatus.PAID;
	const isExpired = status === OrderStatus.EXPIRED;

	// The new tickets and order, and the now-sold seats, aren't in the cached lists yet.
	useEffect(() => {
		if (!isPaid) return;

		void queryClient.invalidateQueries({ queryKey: ['userTickets'] });
		void queryClient.invalidateQueries({ queryKey: ['userOrders'] });
		void queryClient.invalidateQueries({ queryKey: ['movieScreeningSeats'] });
	}, [isPaid, queryClient]);

	return { paymentQuery, isPaid, isExpired };
};
