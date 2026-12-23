import { formatShortDayMonth, formatShortWeekday, formatTime } from '@/shared/utils/formatDate';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

// The ticket stub of a screening card: the time large, the day below. Lights up when the card is hovered.
export const ShowtimeStub = ({ screeningDateTime }: { screeningDateTime: MovieScreening['screeningDateTime'] }) => {
	const screeningDate = new Date(screeningDateTime);

	return (
		<time
			dateTime={screeningDate.toISOString()}
			className='flex w-24 shrink-0 flex-col items-center justify-center gap-1 border-r border-dashed border-border bg-secondary/60 px-2 py-5 text-center sm:w-32 sm:px-3 transition-colors group-hover:bg-primary group-hover:text-primary-foreground'>
			<span className='font-mono text-base font-bold sm:text-xl tracking-tight whitespace-nowrap'>
				{formatTime(screeningDate)}
			</span>
			<span className='text-xs sm:text-sm'>
				{formatShortWeekday(screeningDate)} {formatShortDayMonth(screeningDate)}
			</span>
		</time>
	);
};
