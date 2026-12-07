import { useRef } from 'react';
import { Clapperboard } from 'lucide-react';
import { useGetAllMovieScreeningsQuery } from '@/features/movieScreenings/api/queries/useGetAllMovieScreeningsQuery';
import { DayScreeningsHeader } from '@/features/movieScreenings/components/DayScreeningsHeader/DayScreeningsHeader';
import { ScreeningGrid } from '@/features/movieScreenings/components/DayScreenings/ScreeningGrid';
import { ScreeningSkeletons } from '@/features/movieScreenings/components/DayScreenings/ScreeningSkeletons';
import { EmptyState } from '@/shared/components/EmptyState';
import { Pagination } from '@/shared/components/Pagination/Pagination';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination';
import { usePageParam } from '@/shared/hooks/usePageParam';
import { useMountTime } from '@/shared/hooks/useMountTime';

const DAY_SCREENINGS_HEADING_ID = 'day-screenings-heading';

const startOfNextDay = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);

// Screenings of the picked day, page by page. The page lives in the URL (?page=2).
export const DayScreenings = ({ day }: { day: Date }) => {
	const [page, setPage] = usePageParam();
	// The same on every render, so the query key doesn't change.
	const openedAt = useMountTime();

	// Today's screenings that have already started can't be booked any more, so the list starts at "now".
	const isToday = day <= openedAt && openedAt < startOfNextDay(day);
	const from = isToday ? openedAt : day;

	// From the day's local midnight (or now, for today) to the next midnight.
	const screeningsQuery = useGetAllMovieScreeningsQuery({
		from: from.toISOString(),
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
	const hasScreenings = screeningCount > 0;
	const isEmpty = screeningsQuery.isSuccess && !hasScreenings;
	const hasResults = screeningsQuery.isSuccess && hasScreenings;

	return (
		<section ref={sectionRef} aria-labelledby={DAY_SCREENINGS_HEADING_ID} className='scroll-mt-4 space-y-4'>
			<DayScreeningsHeader headingId={DAY_SCREENINGS_HEADING_ID} day={day} screeningCount={screeningCount} />

			{screeningsQuery.isPending && <ScreeningSkeletons />}

			{screeningsQuery.isError && (
				<p role='alert' className='text-sm text-destructive'>
					We couldn't load the programme. Please try again later.
				</p>
			)}

			{isEmpty && (
				<EmptyState
					icon={Clapperboard}
					title='No screenings on this day'
					description='Pick another day from the bar above.'
				/>
			)}

			{hasResults && (
				<>
					<ScreeningGrid
						screenings={screeningsQuery.data.items}
						isUpdating={screeningsQuery.isPlaceholderData}
					/>
					<Pagination
						pageInfo={screeningsQuery.data.pageInfo}
						onPageChange={handleGoToPageChange}
						label='Programme pages'
					/>
				</>
			)}
		</section>
	);
};
