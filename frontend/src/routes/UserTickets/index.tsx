import { Ticket } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { useCurrentUserId } from '@/features/auth/hooks/useCurrentUserId';
import { useGetUserTicketsQuery } from '@/features/tickets/api/queries/useGetUserTicketsQuery';
import { TicketSection } from '@/features/tickets/components/TicketSection/TicketSection';
import { UserTicketsHeader } from '@/features/tickets/components/UserTicketsHeader/UserTicketsHeader';
import {
	NO_ORDER_TICKETS_DESCRIPTION,
	NO_TICKETS_TITLE,
	TICKETS_LOAD_ERROR_MESSAGE,
} from '@/features/tickets/constants/ticketText';
import { orderIdParamSchema } from '@/features/tickets/schemas/ticketSchema';
import { TicketPeriod, type UserTicketsResponse } from '@/features/tickets/types/Ticket';
import { AccountPageNav } from '@/shared/components/AccountPageNav';
import { BrowseScreeningsLink } from '@/shared/components/BrowseScreeningsLink';
import { EmptyState } from '@/shared/components/EmptyState';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination';
import { ORDER_TICKETS_SEARCH_PARAM } from '@/shared/constants/routes';
import { usePageParam } from '@/shared/hooks/usePageParam';

// "?order=12" shows only that order's tickets; undefined (all tickets) when it's missing or invalid.
const useOrderIdFilter = () => {
	const [searchParams] = useSearchParams();
	const parsedOrderId = orderIdParamSchema.safeParse(searchParams.get(ORDER_TICKETS_SEARCH_PARAM));

	return parsedOrderId.success ? parsedOrderId.data : undefined;
};

// True when any of the sections has at least one ticket, on any page.
const hasAnyTickets = (...ticketPages: UserTicketsResponse[]) =>
	ticketPages.some(ticketPage => ticketPage.pageInfo.totalCount > 0);

// Shown when there are no tickets at all, or none for the chosen order.
const NoTickets = ({ isFilteredByOrder }: { isFilteredByOrder: boolean }) => (
	<EmptyState
		icon={Ticket}
		title={NO_TICKETS_TITLE}
		description={
			isFilteredByOrder
				? NO_ORDER_TICKETS_DESCRIPTION
				: 'Pick a screening from the programme and book your seats.'
		}
		action={<BrowseScreeningsLink />}
	/>
);

const UserTickets = () => {
	const userId = useCurrentUserId();
	const orderId = useOrderIdFilter();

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

	const hasTickets = hasAnyTickets(upcomingQuery.data, pastQuery.data);
	const isFilteredByOrder = orderId !== undefined;

	return (
		<main className='container mx-auto max-w-3xl space-y-8 px-4 py-6'>
			<AccountPageNav />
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
				<NoTickets isFilteredByOrder={isFilteredByOrder} />
			)}
		</main>
	);
};

export default UserTickets;
