import { useSearchParams } from 'react-router';
import { orderIdParamSchema } from '@/features/tickets/schemas/ticketSchema';
import { PAYMENT_ORDER_SEARCH_PARAM } from '@/shared/constants/routes';

// The order id from "?order=12" on the pages Stripe sends the user back to; null when it's missing or invalid.
export const usePaymentOrderId = () => {
	const [searchParams] = useSearchParams();
	const parsedOrderId = orderIdParamSchema.safeParse(searchParams.get(PAYMENT_ORDER_SEARCH_PARAM));

	return parsedOrderId.success ? parsedOrderId.data : null;
};
