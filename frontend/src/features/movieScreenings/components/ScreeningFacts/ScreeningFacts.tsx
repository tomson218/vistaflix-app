import type { ReactNode } from 'react';
import { Calendar, Clock, MapPin, type LucideIcon } from 'lucide-react';
import { formatFullDate, formatTime } from '@/shared/utils/formatDate';

type ScreeningFact = {
	icon: LucideIcon;
	label: string;
	content: ReactNode;
};

type ScreeningFactsProps = {
	screeningDateTime: string;
	cinemaHall: string;
};

// When and where the screening is: three tiles with an icon, a label and the value.
export const ScreeningFacts = ({ screeningDateTime, cinemaHall }: ScreeningFactsProps) => {
	const screeningDate = new Date(screeningDateTime);
	const isoDateTime = screeningDate.toISOString();

	const facts: ScreeningFact[] = [
		{ icon: Calendar, label: 'Date', content: <time dateTime={isoDateTime}>{formatFullDate(screeningDate)}</time> },
		{ icon: Clock, label: 'Time', content: <time dateTime={isoDateTime}>{formatTime(screeningDate)}</time> },
		{ icon: MapPin, label: 'Cinema auditorium', content: cinemaHall },
	];

	return (
		<ul className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
			{facts.map(({ icon: Icon, label, content }) => (
				<li key={label} className='flex items-center gap-3 rounded-md border border-border bg-secondary/60 p-3'>
					<Icon aria-hidden='true' className='size-5 shrink-0 text-primary' />
					<dl>
						<dt className='text-xs font-medium text-muted-foreground'>{label}</dt>
						<dd className='font-mono text-sm font-bold'>{content}</dd>
					</dl>
				</li>
			))}
		</ul>
	);
};
