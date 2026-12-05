import { ArrowLeft, Ticket } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { useMeQuery } from '@/features/auth/api/queries/useMeQuery';
import { useGetUserTicketsQuery } from '@/features/tickets/api/queries/useGetUserTicketsQuery';
import { TicketCard } from '@/features/tickets/components/TicketCard/TicketCard';
import { orderIdParamSchema } from '@/features/tickets/schemas/ticketSchema';
import { TicketPeriod, type UserTicketsResponse } from '@/features/tickets/types/Ticket';
import { EmptyState } from '@/shared/components/EmptyState';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { Pagination } from '@/shared/components/Pagination';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination';
import { usePageParam } from '@/shared/hooks/usePageParam';

// "?order=12" shows only the tickets from that order (linked from the orders page).
const ORDER_SEARCH_PARAM = 'order';

type TicketListProps = {
	title: string;
	tickets: UserTicketsResponse;
	onPageChange: (page: number) => void;
	isPast?: boolean;
	isUpdating?: boolean;
};

// One paged section (Upcoming or Past). Hidden when it has no tickets at all.
const TicketList = ({ title, tickets, onPageChange, isPast = false, isUpdating = false }: TicketListProps) => {
	const hasNoTickets = tickets.pageInfo.totalCount === 0;

	if (hasNoTickets) {
		return null;
	}

	return (
		<section aria-label={title} className='space-y-3'>
			<h2 className='text-lg font-semibold'>
				{title}{' '}
				<span className='text-sm font-normal text-muted-foreground'>({tickets.pageInfo.totalCount})</span>
			</h2>
			<ul aria-busy={isUpdating} className='grid gap-3'>
				{tickets.items.map(ticket => (
					<li key={ticket.id}>
						<TicketCard ticket={ticket} isPast={isPast} />
					</li>
				))}
			</ul>
			<Pagination pageInfo={tickets.pageInfo} onPageChange={onPageChange} label={`${title} tickets pages`} />
		</section>
	);
};

const UserTickets = () => {
	const { data: me } = useMeQuery();
	const userId = me?.id ?? 0;

	const [searchParams] = useSearchParams();
	const parsedOrderId = orderIdParamSchema.safeParse(searchParams.get(ORDER_SEARCH_PARAM));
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
		return <PageError message="We couldn't load your tickets. Please try again later." />;
	}

	const hasNoUpcomingTickets = upcomingQuery.data.pageInfo.totalCount === 0;
	const hasNoPastTickets = pastQuery.data.pageInfo.totalCount === 0;
	const hasNoTickets = hasNoUpcomingTickets && hasNoPastTickets;

	return (
		<main className='container mx-auto max-w-3xl space-y-8 px-4 py-6'>
			<nav className='flex flex-wrap gap-2'>
				<Link to='/home' className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
					<ArrowLeft aria-hidden='true' /> Programme
				</Link>
				<Link to='/orders' className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
					My orders
				</Link>
			</nav>

			<header className='flex flex-wrap items-end justify-between gap-2'>
				<hgroup>
					<h1 className='text-3xl font-bold tracking-tight'>My tickets</h1>
					<p className='text-sm text-muted-foreground'>
						{orderId ? `Tickets from order #${orderId}` : 'All the tickets you have bought.'}
					</p>
				</hgroup>
				{orderId && (
					<Link to='/tickets' className={buttonVariants({ variant: 'outline', size: 'sm' })}>
						Show all tickets
					</Link>
				)}
			</header>

			{hasNoTickets ? (
				<EmptyState
					icon={Ticket}
					title='No tickets yet'
					description={
						orderId
							? 'This order has no tickets.'
							: 'Pick a screening from the programme and book your seats.'
					}
					action={
						<Link to='/home' className={buttonVariants()}>
							Browse screenings
						</Link>
					}
				/>
			) : (
				<>
					<TicketList
						title='Upcoming'
						tickets={upcomingQuery.data}
						onPageChange={setUpcomingPage}
						isUpdating={upcomingQuery.isPlaceholderData}
					/>
					<TicketList
						title='Past'
						tickets={pastQuery.data}
						onPageChange={setPastPage}
						isUpdating={pastQuery.isPlaceholderData}
						isPast
					/>
				</>
			)}
		</main>
	);
};

export default UserTickets;
