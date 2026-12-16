import { Ticket } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { useMeQuery } from '@/features/auth/api/queries/useMeQuery';
import { useGetUserTicketsQuery } from '@/features/tickets/api/queries/useGetUserTicketsQuery';
import { TicketSection } from '@/features/tickets/components/TicketSection/TicketSection';
import { UserTicketsHeader } from '@/features/tickets/components/UserTicketsHeader/UserTicketsHeader';
import {
	NO_ORDER_TICKETS_DESCRIPTION,
	NO_TICKETS_TITLE,
	TICKETS_LOAD_ERROR_MESSAGE,
} from '@/features/tickets/constants/ticketText';
import { orderIdParamSchema } from '@/features/tickets/schemas/ticketSchema';
import { TicketPeriod } from '@/features/tickets/types/Ticket';
import { AccountPageNav } from '@/shared/components/AccountPageNav';
import { BrowseScreeningsLink } from '@/shared/components/BrowseScreeningsLink';
import { EmptyState } from '@/shared/components/EmptyState';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination';
import { ACCOUNT_PATH, ORDERS_PATH, ORDER_TICKETS_SEARCH_PARAM } from '@/shared/constants/routes';
import { usePageParam } from '@/shared/hooks/usePageParam';
import type { AccountPageLink } from '@/shared/types/AccountLink';

const ACCOUNT_PAGE_LINKS: AccountPageLink[] = [
	{ to: ORDERS_PATH, label: 'My orders' },
	{ to: ACCOUNT_PATH, label: 'My account' },
];

const UserTickets = () => {
	const { data: me } = useMeQuery();
	const userId = me?.id ?? 0;

	const [searchParams] = useSearchParams();
	const parsedOrderId = orderIdParamSchema.safeParse(searchParams.get(ORDER_TICKETS_SEARCH_PARAM));
	const orderId = parsedOrderId.success ? parsedOrderId.data : undefined;

	// Each section pages on its own, so each keeps its own page in the URL.
	const [upcomingPage, setUpcomingPage] = usePageParam('upcomingPage');
	const [pastPage, setPastPage] = usePageParam('pastPage');

	const upcomingQuery = useGetUserTicketsQuery(userId, {
		period: TicketPeriod.UPCOMING,
		orderId,
		page: upcomingPage,
		pageSize: DEFAULT_PAGE_SIZE,
	});
	const pastQuery = useGetUserTicketsQuery(userId, {
		period: TicketPeriod.PAST,
		orderId,
		page: pastPage,
		pageSize: DEFAULT_PAGE_SIZE,
	});

	const isLoading = upcomingQuery.isPending || pastQuery.isPending;
	const hasError = upcomingQuery.isError || pastQuery.isError;

	if (isLoading) {
		return <PageLoading />;
	}

	if (hasError) {
		return <PageError message={TICKETS_LOAD_ERROR_MESSAGE} />;
	}

	const hasUpcomingTickets = upcomingQuery.data.pageInfo.totalCount > 0;
	const hasPastTickets = pastQuery.data.pageInfo.totalCount > 0;
	const hasTickets = hasUpcomingTickets || hasPastTickets;
	const isFilteredByOrder = orderId !== undefined;
	const emptyDescription = isFilteredByOrder
		? NO_ORDER_TICKETS_DESCRIPTION
		: 'Pick a screening from the programme and book your seats.';

	return (
		<main className='container mx-auto max-w-3xl space-y-8 px-4 py-6'>
			<AccountPageNav links={ACCOUNT_PAGE_LINKS} />
			<UserTicketsHeader orderId={orderId} />

			{hasTickets ? (
				<>
					<TicketSection
						title='Upcoming'
						tickets={upcomingQuery.data}
						onPageChange={setUpcomingPage}
						isUpdating={upcomingQuery.isPlaceholderData}
					/>
					<TicketSection
						title='Past'
						tickets={pastQuery.data}
						onPageChange={setPastPage}
						isUpdating={pastQuery.isPlaceholderData}
						isPast
					/>
				</>
			) : (
				<EmptyState
					icon={Ticket}
					title={NO_TICKETS_TITLE}
					description={emptyDescription}
					action={<BrowseScreeningsLink />}
				/>
			)}
		</main>
	);
};

export default UserTickets;
