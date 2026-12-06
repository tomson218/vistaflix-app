import { axiosInstance } from '@/api/axiosInstance';
import { useMutation } from '@tanstack/react-query';
import { PAYMENT_REQUEST_TIMEOUT_MS } from '@/features/orders/api/paymentRequests';
import type { Checkout, CheckoutRequest } from '@/features/orders/types/Order';

// Holds the seats in a pending order and opens Stripe's payment page for it.
export const useCreateCheckoutMutation = () => {
	const createCheckout = async (request: CheckoutRequest): Promise<Checkout> => {
		const response = await axiosInstance.post<Checkout>('/api/v1/orders/checkout', request, {
			timeout: PAYMENT_REQUEST_TIMEOUT_MS,
		});
		return response.data;
	};

	return useMutation({
		mutationFn: createCheckout,
	});
};
