import { ChevronRight, ReceiptText } from 'lucide-react';
import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { UserOrder } from '@/features/orders/types/Order';
import { OrderHeading } from '@/features/orders/components/OrderCard/OrderHeading';
import { OrderTotals } from '@/features/orders/components/OrderCard/OrderTotals';
import { DownloadTicketsPdfButton } from '@/features/orders/components/OrderCard/DownloadTicketsPdfButton';
import { viewOrderTicketsLabel } from '@/features/orders/constants/orderText';
import { orderTicketsPath } from '@/shared/constants/routes';

// One past order: when it was placed, how many tickets it has and what it cost,
// with a link to its tickets and their PDF.
export const OrderCard = ({ order }: { order: UserOrder }) => {
	const orderTicketsUrl = orderTicketsPath(order.id);

	return (
		<Card className='flex-row flex-wrap items-center gap-4 p-4'>
			<ReceiptText
				aria-hidden='true'
				className='size-10 shrink-0 rounded-full bg-primary/10 p-2.5 text-primary'
			/>

			<OrderHeading orderId={order.id} createdAt={order.createdAt} />
			<OrderTotals ticketCount={order.ticketCount} totalAmount={order.totalAmount} />

			<DownloadTicketsPdfButton orderId={order.id} />

			<Link
				to={orderTicketsUrl}
				aria-label={viewOrderTicketsLabel(order.id)}
				className={buttonVariants({ variant: 'outline', size: 'sm', className: 'w-full sm:w-auto' })}>
				View tickets <ChevronRight aria-hidden='true' />
			</Link>
		</Card>
	);
};
