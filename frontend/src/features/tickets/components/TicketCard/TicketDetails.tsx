import type { ReactNode } from 'react';
import { Calendar, Clock, MapPin, type LucideIcon } from 'lucide-react';
import { formatFullDate, formatTime } from '@/shared/utils/formatDate';
import type { UserTicket } from '@/features/tickets/types/Ticket';

type TicketDetail = {
	icon: LucideIcon;
	// Read by screen readers in place of the icon.
	label: string;
	content: ReactNode;
};

// When and where: one row of icon + text items.
export const TicketDetails = ({
	screeningDateTime,
	cinemaHall,
}: {
	screeningDateTime: UserTicket['screeningDateTime'];
	cinemaHall: UserTicket['cinemaHall'];
}) => {
	const screeningDate = new Date(screeningDateTime);
	const isoDateTime = screeningDate.toISOString();

	const details: TicketDetail[] = [
		{ icon: Calendar, label: 'Date', content: <time dateTime={isoDateTime}>{formatFullDate(screeningDate)}</time> },
		{ icon: Clock, label: 'Time', content: <time dateTime={isoDateTime}>{formatTime(screeningDate)}</time> },
		{ icon: MapPin, label: 'Hall', content: cinemaHall },
	];

	return (
		<ul className='flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground'>
			{details.map(({ icon: Icon, label, content }) => (
				<li key={label} className='flex items-center gap-1.5'>
					<Icon aria-hidden='true' className='size-4' />
					<span className='sr-only'>{label}:</span>
					{content}
				</li>
			))}
		</ul>
	);
};
