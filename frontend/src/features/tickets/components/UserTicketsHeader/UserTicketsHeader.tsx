import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { PageTitle } from '@/shared/components/PageTitle';
import { TICKETS_PATH } from '@/shared/constants/routes';
import type { Order } from '@/features/orders/types/Order';

// The page title; when filtered to one order, also a link back to all tickets.
export const UserTicketsHeader = ({
	orderId,
}: {
	// Set when the list shows only the tickets of one order.
	orderId?: Order['id'];
}) => {
	const isFilteredByOrder = orderId !== undefined;
	const description = isFilteredByOrder ? `Tickets from order #${orderId}` : 'All the tickets you have bought.';

	return (
		<header className='flex flex-wrap items-end justify-between gap-2'>
			<PageTitle title='My tickets' description={description} />
			{isFilteredByOrder && (
				<Link to={TICKETS_PATH} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
					Show all tickets
				</Link>
			)}
		</header>
	);
};
