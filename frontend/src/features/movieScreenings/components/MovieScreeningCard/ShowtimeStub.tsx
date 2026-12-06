import { formatShortDayMonth, formatShortWeekday, formatTime } from '@/shared/utils/formatDate';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

// The ticket stub of a screening card: the time large, the day below. Lights up when the card is hovered.
export const ShowtimeStub = ({ screeningDateTime }: { screeningDateTime: MovieScreening['screeningDateTime'] }) => {
	const screeningDate = new Date(screeningDateTime);

	return (
		<time
			dateTime={screeningDate.toISOString()}
			className='flex w-32 shrink-0 flex-col items-center justify-center gap-1 border-r border-dashed border-border bg-secondary/60 px-3 py-5 text-center transition-colors group-hover:bg-primary group-hover:text-primary-foreground'>
			<span className='font-mono text-xl font-bold tracking-tight whitespace-nowrap'>
				{formatTime(screeningDate)}
			</span>
			<span className='font-mono text-xs tracking-widest uppercase'>
				{formatShortWeekday(screeningDate)} {formatShortDayMonth(screeningDate)}
			</span>
		</time>
	);
};
