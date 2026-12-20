import { useRef } from 'react';
import { useGetAllMovieScreeningsQuery } from '@/features/movieScreenings/api/queries/useGetAllMovieScreeningsQuery';
import { DayScreeningsHeader } from '@/features/movieScreenings/components/DayScreeningsHeader/DayScreeningsHeader';
import { DayScreeningsList } from '@/features/movieScreenings/components/DayScreenings/DayScreeningsList';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination';
import { usePageParam } from '@/shared/hooks/usePageParam';
import { useMountTime } from '@/shared/hooks/useMountTime';

const DAY_SCREENINGS_HEADING_ID = 'day-screenings-heading';

const startOfNextDay = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);

// Today's screenings that have already started can't be booked any more, so today's list starts at "now".
const screeningsStart = (day: Date, openedAt: Date) => {
	const isToday = day <= openedAt && openedAt < startOfNextDay(day);

	return isToday ? openedAt : day;
};

// Screenings of the picked day, page by page. The page lives in the URL (?page=2).
export const DayScreenings = ({ day }: { day: Date }) => {
	const [page, setPage] = usePageParam();
	// The same on every render, so the query key doesn't change.
	const openedAt = useMountTime();

	// From the day's local midnight (or now, for today) to the next midnight.
	const screeningsQuery = useGetAllMovieScreeningsQuery({
		from: screeningsStart(day, openedAt).toISOString(),
		to: startOfNextDay(day).toISOString(),
		page,
		pageSize: DEFAULT_PAGE_SIZE,
	});

	const sectionRef = useRef<HTMLElement>(null);

	const handleGoToPageChange = (nextPage: number) => {
		setPage(nextPage);
		// The page links are under the list, so bring the top of the new page into view.
		sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	const screeningCount = screeningsQuery.data?.pageInfo.totalCount ?? 0;

	return (
		<section ref={sectionRef} aria-labelledby={DAY_SCREENINGS_HEADING_ID} className='scroll-mt-4 space-y-4'>
			<DayScreeningsHeader headingId={DAY_SCREENINGS_HEADING_ID} day={day} screeningCount={screeningCount} />
			<DayScreeningsList screeningsQuery={screeningsQuery} onPageChange={handleGoToPageChange} />
		</section>
	);
};
