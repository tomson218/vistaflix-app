import { axiosInstance } from '@/api/axiosInstance';
import { useQuery } from '@tanstack/react-query';
import { PAYMENT_REQUEST_TIMEOUT_MS } from '@/features/orders/api/paymentRequests';
import type { Order, OrderPayment } from '@/features/orders/types/Order';

// Releases the seats of an order the user didn't pay for and returns the seats it held.
// Runs once when the "payment cancelled" page opens; a query rather than a mutation so React's
// double-run of effects in development can't send it twice. Never refetched: a second call
// would find the seats already released and return none.
export const useCancelPaymentQuery = (orderId: Order['id']) => {
	const cancelPayment = async (): Promise<OrderPayment> => {
		const response = await axiosInstance.post<OrderPayment>(`/api/v1/orders/${orderId}/payment/cancel`, null, {
			timeout: PAYMENT_REQUEST_TIMEOUT_MS,
		});
		return response.data;
	};

	return useQuery({
		queryKey: ['orderPaymentCancel', orderId],
		queryFn: cancelPayment,
		enabled: !!orderId,
		staleTime: Infinity,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: false,
	});
};
