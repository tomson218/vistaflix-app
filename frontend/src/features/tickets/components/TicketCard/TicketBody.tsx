import type { UserTicket } from '@/features/tickets/types/Ticket';
import { TicketDetails } from '@/features/tickets/components/TicketCard/TicketDetails';
import { TicketHeading } from '@/features/tickets/components/TicketCard/TicketHeading';

type TicketBodyProps = {
	ticket: UserTicket;
	isPast: boolean;
};

// The main part of a ticket: what is showing, then when and where.
export const TicketBody = ({ ticket, isPast }: TicketBodyProps) => (
	<section className='min-w-0 flex-1 space-y-3 p-4'>
		<TicketHeading
			screeningName={ticket.screeningName}
			movieTitle={ticket.movieTitle}
			movieScreeningId={ticket.movieScreeningId}
			isPast={isPast}
		/>
		<TicketDetails screeningDateTime={ticket.screeningDateTime} cinemaHall={ticket.cinemaHall} />
	</section>
);
