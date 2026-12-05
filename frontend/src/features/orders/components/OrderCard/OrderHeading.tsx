import { formatFullDate, formatTime } from '@/shared/utils/formatDate';

type OrderHeadingProps = {
	orderId: number;
	createdAt: string;
};

// "Order #12" and when it was placed.
export const OrderHeading = ({ orderId, createdAt }: OrderHeadingProps) => {
	const placedAt = new Date(createdAt);

	return (
		<hgroup className='min-w-0 flex-1'>
			<h3 className='font-semibold'>Order #{orderId}</h3>
			<p className='text-sm text-muted-foreground'>
				Placed on{' '}
				<time dateTime={placedAt.toISOString()}>
					{formatFullDate(placedAt)}, {formatTime(placedAt)}
				</time>
			</p>
		</hgroup>
	);
};
