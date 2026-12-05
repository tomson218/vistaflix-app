import { useMemo, useRef } from 'react';
import { Link } from 'react-router';
import { Clapperboard, ReceiptText, Ticket } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { useGetAllMovieScreeningsQuery } from '@/features/movieScreenings/api/queries/useGetAllMovieScreeningsQuery';
import { MovieScreeningCard } from '@/features/movieScreenings/components/MovieScreeningCard/MovieScreeningCard';
import { ScreeningDayPicker } from '@/features/movieScreenings/components/ScreeningDayPicker/ScreeningDayPicker';
import { useScreeningDayParam } from '@/features/movieScreenings/hooks/useScreeningDayParam';
import { BrandMark } from '@/shared/components/BrandMark';
import { EmptyState } from '@/shared/components/EmptyState';
import { Pagination } from '@/shared/components/Pagination';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination';
import { usePageParam } from '@/shared/hooks/usePageParam';
import { formatFullDate, formatIsoDate } from '@/shared/utils/formatDate';
import { range } from '@/shared/utils/range';
import { rangeDates } from '@/shared/utils/rangeDates';

const SKELETON_CARD_COUNT = 6;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const startOfNextDay = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);

const ScreeningSkeletons = () => (
	<ul aria-busy='true' className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
		{range(SKELETON_CARD_COUNT).map(skeletonIndex => (
			<li
				key={skeletonIndex}
				className='h-32 w-full rounded-xl bg-muted/60 animate-pulse border border-border/50'
			/>
		))}
	</ul>
);

const Home = () => {
	// All selectable days, from today up to two weeks from now, each at local midnight.
	const selectableDays = useMemo(() => {
		const [firstDay, lastDay] = rangeDates();
		// Rounded, because a daylight-saving change makes one day 23 or 25 hours long.
		const dayCount = Math.round((lastDay.getTime() - firstDay.getTime()) / MS_PER_DAY) + 1;

		return range(dayCount).map(
			dayOffset => new Date(firstDay.getFullYear(), firstDay.getMonth(), firstDay.getDate() + dayOffset),
		);
	}, []);

	// The picked day and the page both live in the URL: /home?date=2026-12-08&page=2
	const [selectedDayIndex, selectDay] = useScreeningDayParam(selectableDays);
	const [page, setPage] = usePageParam();
	const selectedDay = selectableDays[selectedDayIndex];

	// Screenings of the picked day only: from its local midnight to the next one.
	const screeningsQuery = useGetAllMovieScreeningsQuery({
		from: selectedDay.toISOString(),
		to: startOfNextDay(selectedDay).toISOString(),
		page,
		pageSize: DEFAULT_PAGE_SIZE,
	});

	const screeningsRef = useRef<HTMLElement>(null);

	const changePage = (nextPage: number) => {
		setPage(nextPage);
		// The page links are under the list, so bring the top of the new page into view.
		screeningsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	const screeningCount = screeningsQuery.data?.pageInfo.totalCount ?? 0;
	const hasScreenings = screeningCount > 0;

	return (
		<main className='container mx-auto space-y-8 px-4 py-8 max-w-7xl'>
			{/* Top bar: wordmark and account links */}
			<header className='flex flex-wrap items-center justify-between gap-4'>
				<BrandMark />
				<nav aria-label='Your account' className='flex flex-wrap items-center gap-2'>
					<Link to='/tickets' className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
						<Ticket aria-hidden='true' /> My tickets
					</Link>
					<Link to='/orders' className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
						<ReceiptText aria-hidden='true' /> My orders
					</Link>
				</nav>
			</header>

			{/* Page title */}
			<hgroup className='space-y-2 pt-4'>
				<p className='font-mono text-xs tracking-[0.25em] text-primary uppercase'>Now showing</p>
				<h1 className='text-4xl font-extrabold tracking-tight sm:text-5xl'>What&apos;s on</h1>
				<p className='text-muted-foreground'>Pick a day, then a showtime, and book your seat.</p>
			</hgroup>

			{/* Day picker: a carousel of the next two weeks */}
			<ScreeningDayPicker days={selectableDays} selectedDayIndex={selectedDayIndex} onSelectDay={selectDay} />

			{/* Screenings of the picked day, page by page (Grid) */}
			<section ref={screeningsRef} aria-labelledby='day-screenings-heading' className='scroll-mt-4 space-y-4'>
				<header className='flex flex-wrap items-center justify-between gap-2'>
					<h2 id='day-screenings-heading' className='text-2xl font-bold tracking-tight'>
						<time dateTime={formatIsoDate(selectedDay)}>{formatFullDate(selectedDay)}</time>
					</h2>
					{hasScreenings && (
						<span className='rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground'>
							Screenings: {screeningCount}
						</span>
					)}
				</header>

				{screeningsQuery.isPending && <ScreeningSkeletons />}

				{screeningsQuery.isError && (
					<p role='alert' className='text-sm text-destructive'>
						We couldn't load the programme. Please try again later.
					</p>
				)}

				{screeningsQuery.isSuccess && !hasScreenings && (
					<EmptyState
						icon={Clapperboard}
						title='No screenings on this day'
						description='Pick another day from the bar above.'
					/>
				)}

				{screeningsQuery.isSuccess && hasScreenings && (
					<>
						<ul
							aria-busy={screeningsQuery.isPlaceholderData}
							className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 transition-opacity aria-busy:opacity-60'>
							{screeningsQuery.data.items.map(screening => (
								<li key={screening.id} className='flex'>
									<MovieScreeningCard movieScreening={screening} />
								</li>
							))}
						</ul>
						<Pagination
							pageInfo={screeningsQuery.data.pageInfo}
							onPageChange={changePage}
							label='Programme pages'
						/>
					</>
				)}
			</section>
		</main>
	);
};

export default Home;
