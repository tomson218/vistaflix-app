import type { UserTicket } from '@/features/tickets/types/Ticket';
import { TicketDetails } from '@/features/tickets/components/TicketCard/TicketDetails';
import { TicketHeading } from '@/features/tickets/components/TicketCard/TicketHeading';

// The main part of a ticket: what is showing, then when and where.
export const TicketBody = ({ ticket, isPast }: { ticket: UserTicket; isPast: boolean }) => (
	<section className='relative min-w-0 flex-1 space-y-3 p-4'>
		<TicketHeading
			screeningName={ticket.screeningName}
			movieTitle={ticket.movieTitle}
			movieScreeningId={ticket.movieScreeningId}
			isPast={isPast}
		/>
		<TicketDetails screeningDateTime={ticket.screeningDateTime} cinemaHall={ticket.cinemaHall} />
	</section>
);
