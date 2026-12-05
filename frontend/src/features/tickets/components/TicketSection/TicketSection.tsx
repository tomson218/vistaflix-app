import type { UserTicketsResponse } from '@/features/tickets/types/Ticket';
import { TicketCard } from '@/features/tickets/components/TicketCard/TicketCard';
import { Pagination } from '@/shared/components/Pagination/Pagination';

type TicketSectionProps = {
	title: string;
	tickets: UserTicketsResponse;
	onPageChange: (page: number) => void;
	isPast?: boolean;
	// True while the next page loads.
	isUpdating?: boolean;
};

// One paged section (Upcoming or Past) titled with its ticket count. Hidden when it has no tickets at all.
export const TicketSection = ({
	title,
	tickets,
	onPageChange,
	isPast = false,
	isUpdating = false,
}: TicketSectionProps) => {
	const ticketCount = tickets.pageInfo.totalCount;
	const hasNoTickets = ticketCount === 0;

	if (hasNoTickets) {
		return null;
	}

	return (
		<section aria-label={title} className='space-y-3'>
			<h2 className='text-lg font-semibold'>
				{title} <span className='text-sm font-normal text-muted-foreground'>({ticketCount})</span>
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
