import { formatFullDate, formatIsoDate } from '@/shared/utils/formatDate';

type DayScreeningsHeaderProps = {
	// Used by the list's aria-labelledby.
	headingId: string;
	day: Date;
	screeningCount: number;
};

// The picked day as a heading, with how many screenings it has.
export const DayScreeningsHeader = ({ headingId, day, screeningCount }: DayScreeningsHeaderProps) => {
	const hasScreenings = screeningCount > 0;

	return (
		<header className='flex flex-wrap items-center justify-between gap-2'>
			<h2 id={headingId} className='text-2xl font-bold tracking-tight'>
				<time dateTime={formatIsoDate(day)}>{formatFullDate(day)}</time>
			</h2>
			{hasScreenings && (
				<span className='rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground'>
					Screenings: {screeningCount}
				</span>
			)}
		</header>
	);
};
