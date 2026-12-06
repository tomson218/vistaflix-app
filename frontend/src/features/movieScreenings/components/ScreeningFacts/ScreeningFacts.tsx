import type { ReactNode } from 'react';
import { Calendar, Clock, MapPin, type LucideIcon } from 'lucide-react';
import { ScreeningFactTile } from '@/features/movieScreenings/components/ScreeningFacts/ScreeningFactTile';
import { formatFullDate, formatTime } from '@/shared/utils/formatDate';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

type ScreeningFact = {
	icon: LucideIcon;
	label: string;
	content: ReactNode;
};

// When and where the screening is: three tiles with an icon, a label and the value.
export const ScreeningFacts = ({
	screeningDateTime,
	cinemaHall,
}: {
	screeningDateTime: MovieScreening['screeningDateTime'];
	cinemaHall: MovieScreening['cinemaHall'];
}) => {
	const screeningDate = new Date(screeningDateTime);
	const isoDateTime = screeningDate.toISOString();

	const facts: ScreeningFact[] = [
		{ icon: Calendar, label: 'Date', content: <time dateTime={isoDateTime}>{formatFullDate(screeningDate)}</time> },
		{ icon: Clock, label: 'Time', content: <time dateTime={isoDateTime}>{formatTime(screeningDate)}</time> },
		{ icon: MapPin, label: 'Cinema auditorium', content: cinemaHall },
	];

	return (
		<ul className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
			{facts.map(({ icon, label, content }) => (
				<ScreeningFactTile key={label} icon={icon} label={label}>
					{content}
				</ScreeningFactTile>
			))}
		</ul>
	);
};
