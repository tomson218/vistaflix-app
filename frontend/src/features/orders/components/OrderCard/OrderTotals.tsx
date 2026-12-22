import { formatPrice } from '@/shared/utils/formatPrice';
import type { UserOrder } from '@/features/orders/types/Order';

// How many tickets the order has and what it cost. Each term sits above its value:
// the grid fills column by column. A row of its own on phones.
export const OrderTotals = ({
	ticketCount,
	totalAmount,
}: {
	ticketCount: UserOrder['ticketCount'];
	// In grosze.
	totalAmount: UserOrder['totalAmount'];
}) => {
	const isSingleTicket = ticketCount === 1;
	const ticketLabel = isSingleTicket ? 'ticket' : 'tickets';

	return (
		<dl className='grid grid-flow-col grid-rows-2 w-full justify-start gap-x-6 text-sm sm:w-auto sm:text-right'>
			<dt className='text-muted-foreground'>Tickets</dt>
			<dd className='font-medium'>
				{ticketCount} <span className='sr-only'>{ticketLabel}</span>
			</dd>
			<dt className='text-muted-foreground'>Total</dt>
			<dd className='font-bold tabular-nums'>{formatPrice(totalAmount)}</dd>
		</dl>
	);
};
