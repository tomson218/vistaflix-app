import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { UserTicket } from '@/features/tickets/types/Ticket';
import { FallbackImage } from '@/shared/components/FallbackImage';
import { TicketDetails } from '@/features/tickets/components/TicketCard/TicketDetails';
import { TicketHeading } from '@/features/tickets/components/TicketCard/TicketHeading';
import { TicketStub } from '@/features/tickets/components/TicketCard/TicketStub';

type TicketCardProps = {
	ticket: UserTicket;
	// Past tickets are dimmed and labelled; the page decides, so every card uses the same "now".
	isPast?: boolean;
};

// A cinema ticket: movie and screening on the left, a tear-off stub with the seat on the right.
export const TicketCard = ({ ticket, isPast = false }: TicketCardProps) => (
	<Card className={cn('flex-row gap-0 overflow-hidden p-0', isPast && 'opacity-70')}>
		<FallbackImage path={ticket.posterPath} className='hidden w-24 shrink-0 bg-muted object-cover sm:block' />

		<section className='min-w-0 flex-1 space-y-3 p-4'>
			<TicketHeading
				screeningName={ticket.screeningName}
				movieTitle={ticket.movieTitle}
				movieScreeningId={ticket.movieScreeningId}
				isPast={isPast}
			/>
			<TicketDetails screeningDateTime={ticket.screeningDateTime} cinemaHall={ticket.cinemaHall} />
		</section>

		<TicketStub seating={ticket.seating} amount={ticket.amount} />
	</Card>
);
