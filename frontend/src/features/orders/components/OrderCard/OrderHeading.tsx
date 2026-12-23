import { formatFullDate, formatTime } from '@/shared/utils/formatDate';
import { orderHeading } from '@/features/orders/constants/orderText';
import type { Order } from '@/features/orders/types/Order';

// "Order #12" and when it was placed.
export const OrderHeading = ({ orderId, createdAt }: { orderId: Order['id']; createdAt: Order['createdAt'] }) => {
	const placedAt = new Date(createdAt);

	return (
		<hgroup className='min-w-0 basis-full sm:flex-1'>
			<h3 className='font-semibold'>{orderHeading(orderId)}</h3>
			<p className='text-sm text-balance text-muted-foreground'>
				Placed on{' '}
				<time dateTime={placedAt.toISOString()}>
					{formatFullDate(placedAt)}, {formatTime(placedAt)}
				</time>
			</p>
		</hgroup>
	);
};
