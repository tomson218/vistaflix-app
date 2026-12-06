import { axiosInstance } from '@/api/axiosInstance';
import { useQuery } from '@tanstack/react-query';
import { PAYMENT_REQUEST_TIMEOUT_MS } from '@/features/orders/api/paymentRequests';
import { OrderStatus, type Order, type OrderPayment } from '@/features/orders/types/Order';

const POLL_INTERVAL_MS = 2_000;
// About half a minute of polling; after that the page says the payment is still being processed.
const MAX_POLLS = 15;

// Asks the backend (which asks Stripe) whether an order was paid. A POST, but safe to repeat,
// so it runs as a query: it starts on page load and polls while the payment is still pending.
export const useConfirmPaymentQuery = (orderId: Order['id']) => {
	const confirmPayment = async (): Promise<OrderPayment> => {
		const response = await axiosInstance.post<OrderPayment>(`/api/v1/orders/${orderId}/payment/confirm`, null, {
			timeout: PAYMENT_REQUEST_TIMEOUT_MS,
		});
		return response.data;
	};

	return useQuery({
		queryKey: ['orderPayment', orderId],
		queryFn: confirmPayment,
		enabled: !!orderId,
		refetchInterval: query => {
			const isPending = query.state.data?.status === OrderStatus.PENDING;
			const hasPollsLeft = query.state.dataUpdateCount < MAX_POLLS;

			return isPending && hasPollsLeft ? POLL_INTERVAL_MS : false;
		},
	});
};
