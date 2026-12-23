import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Calendar, Clock, MapPin, Ticket } from 'lucide-react';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import { formatFullDate, formatTime } from '@/shared/utils/formatDate';
import { formatPrice } from '@/shared/utils/formatPrice';

type ScreeningDetail = {
	icon: LucideIcon;
	// Read by screen readers in place of the decorative icon.
	label: string;
	content: ReactNode;
};

// Date, time, hall and ticket price of a screening, shown on the screening page and at the top of the booking pages.
export const ScreeningInfo = ({ screening }: { screening: MovieScreening }) => {
	const screeningDate = new Date(screening.screeningDateTime);
	const isoDateTime = screeningDate.toISOString();

	const details: ScreeningDetail[] = [
		{
			icon: Calendar,
			label: 'Date',
			content: <time dateTime={isoDateTime}>{formatFullDate(screeningDate)}</time>,
		},
		{
			icon: Clock,
			label: 'Time',
			content: <time dateTime={isoDateTime}>{formatTime(screeningDate)}</time>,
		},
		{ icon: MapPin, label: 'Hall', content: screening.cinemaHall },
		{ icon: Ticket, label: 'Price', content: `${formatPrice(screening.ticketPrice)} per ticket` },
	];

	return (
		<ul className='flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground'>
			{details.map(({ icon: Icon, label, content }) => (
				<li key={label} className='flex items-center gap-2'>
					<Icon aria-hidden='true' className='size-4 text-primary' />
					<span className='sr-only'>{label}:</span>
					{content}
				</li>
			))}
		</ul>
	);
};
