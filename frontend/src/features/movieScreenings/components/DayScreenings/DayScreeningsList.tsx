import { Clapperboard } from 'lucide-react';
import type { useGetAllMovieScreeningsQuery } from '@/features/movieScreenings/api/queries/useGetAllMovieScreeningsQuery';
import { ScreeningGrid } from '@/features/movieScreenings/components/DayScreenings/ScreeningGrid';
import { ScreeningSkeletons } from '@/features/movieScreenings/components/DayScreenings/ScreeningSkeletons';
import { EmptyState } from '@/shared/components/EmptyState';
import { Pagination } from '@/shared/components/Pagination/Pagination';

// The day's screenings with their page links, or what to show while they load, fail or are none.
export const DayScreeningsList = ({
	screeningsQuery,
	onPageChange,
}: {
	screeningsQuery: ReturnType<typeof useGetAllMovieScreeningsQuery>;
	onPageChange: (nextPage: number) => void;
}) => {
	if (screeningsQuery.isPending) {
		return <ScreeningSkeletons />;
	}

	if (screeningsQuery.isError) {
		return (
			<p role='alert' className='text-sm text-destructive'>
				We couldn't load the programme. Please try again later.
			</p>
		);
	}

	const hasScreenings = screeningsQuery.data.pageInfo.totalCount > 0;

	if (!hasScreenings) {
		return (
			<EmptyState
				icon={Clapperboard}
				title='No screenings on this day'
				description='Pick another day from the bar above.'
			/>
		);
	}

	return (
		<>
			<ScreeningGrid screenings={screeningsQuery.data.items} isUpdating={screeningsQuery.isPlaceholderData} />
			<Pagination pageInfo={screeningsQuery.data.pageInfo} onPageChange={onPageChange} label='Programme pages' />
		</>
	);
};
