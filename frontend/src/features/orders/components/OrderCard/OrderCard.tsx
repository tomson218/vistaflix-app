import { ChevronRight, ReceiptText } from 'lucide-react';
import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { UserOrder } from '@/features/orders/types/Order';
import { formatFullDate, formatTime } from '@/shared/utils/formatDate';
import { formatPrice } from '@/shared/utils/formatPrice';

// One past order: when it was placed, how many tickets it has and what it cost.
export const OrderCard = ({ order }: { order: UserOrder }) => {
	const createdAt = new Date(order.createdAt);
	const ticketLabel = order.ticketCount === 1 ? 'ticket' : 'tickets';

	return (
		<Card className='flex-row flex-wrap items-center gap-4 p-4'>
			<ReceiptText
				aria-hidden='true'
				className='size-10 shrink-0 rounded-full bg-primary/10 p-2.5 text-primary'
			/>

			<hgroup className='min-w-0 flex-1'>
				<h3 className='font-semibold'>Order #{order.id}</h3>
				<p className='text-sm text-muted-foreground'>
					Placed on{' '}
					<time dateTime={createdAt.toISOString()}>
						{formatFullDate(createdAt)}, {formatTime(createdAt)}
					</time>
				</p>
			</hgroup>

			{/* Each term sits above its value: the grid fills column by column. */}
			<dl className='grid grid-flow-col grid-rows-2 gap-x-6 text-right text-sm'>
				<dt className='text-muted-foreground'>Tickets</dt>
				<dd className='font-medium'>
					{order.ticketCount} <span className='sr-only'>{ticketLabel}</span>
				</dd>
				<dt className='text-muted-foreground'>Total</dt>
				<dd className='font-bold tabular-nums'>{formatPrice(order.totalAmount)}</dd>
			</dl>

			<Link
				to={`/tickets?order=${order.id}`}
				aria-label={`View tickets from order ${order.id}`}
				className={buttonVariants({ variant: 'outline', size: 'sm', className: 'w-full sm:w-auto' })}>
				View tickets <ChevronRight aria-hidden='true' />
			</Link>
		</Card>
	);
};
