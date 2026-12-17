import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { PageTitle } from '@/shared/components/PageTitle';
import { TICKETS_PATH } from '@/shared/constants/routes';
import type { Order } from '@/features/orders/types/Order';
import {
	ALL_TICKETS_DESCRIPTION,
	MY_TICKETS_TITLE,
	SHOW_ALL_TICKETS_LABEL,
	orderTicketsDescription,
} from '@/features/tickets/constants/ticketText';

// The page title; when filtered to one order, also a link back to all tickets.
export const UserTicketsHeader = ({
	orderId,
}: {
	// Set when the list shows only the tickets of one order.
	orderId?: Order['id'];
}) => {
	const isFilteredByOrder = orderId !== undefined;
	const description = isFilteredByOrder ? orderTicketsDescription(orderId) : ALL_TICKETS_DESCRIPTION;

	return (
		<header className='flex flex-wrap items-end justify-between gap-2'>
			<PageTitle title={MY_TICKETS_TITLE} description={description} />
			{isFilteredByOrder && (
				<Link to={TICKETS_PATH} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
					{SHOW_ALL_TICKETS_LABEL}
				</Link>
			)}
		</header>
	);
};
