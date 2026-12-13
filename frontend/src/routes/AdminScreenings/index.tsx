import { useState } from 'react';
import { CalendarClock, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDeleteScreeningMutation } from '@/features/admin/api/mutations/useDeleteScreeningMutation';
import { AdminNav } from '@/features/admin/components/AdminNav/AdminNav';
import { ADD_SCREENING_LABEL } from '@/features/admin/constants/adminText';
import { ConfirmDeleteDialog } from '@/features/admin/components/ConfirmDeleteDialog/ConfirmDeleteDialog';
import { ScreeningFormDialog } from '@/features/admin/components/ScreeningFormDialog/ScreeningFormDialog';
import { ScreeningTable } from '@/features/admin/components/ScreeningTable/ScreeningTable';
import type { ScreeningListItem } from '@/features/admin/types/Admin';
import { useGetAllMovieScreeningsQuery } from '@/features/movieScreenings/api/queries/useGetAllMovieScreeningsQuery';
import { useGetAllMoviesQuery } from '@/features/movies/api/queries/useGetAllMoviesQuery';
import { EmptyState } from '@/shared/components/EmptyState';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { PageTitle } from '@/shared/components/PageTitle';
import { DEFAULT_PAGE_SIZE, FIRST_PAGE, MAX_PAGE_SIZE } from '@/shared/constants/pagination';
import { useMountTime } from '@/shared/hooks/useMountTime';
import { usePageParam } from '@/shared/hooks/usePageParam';
import { getServerErrorMessage } from '@/shared/utils/getServerErrorMessage';

// Today's screenings onwards: past ones can't be booked any more, so there is nothing to manage.
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const AdminScreenings = () => {
	const mountTime = useMountTime();
	const [page, setPage] = usePageParam();
	// Every film, for the film picker and the film column.
	const moviesQuery = useGetAllMoviesQuery({ page: FIRST_PAGE, pageSize: MAX_PAGE_SIZE });
	const screeningsQuery = useGetAllMovieScreeningsQuery({
		page,
		pageSize: DEFAULT_PAGE_SIZE,
		from: startOfDay(mountTime).toISOString(),
	});
	const deleteScreening = useDeleteScreeningMutation();
	const [isScreeningFormOpen, setIsScreeningFormOpen] = useState(false);
	// The screening being edited; undefined while adding a new one.
	const [screeningToEdit, setScreeningToEdit] = useState<ScreeningListItem>();
	const [screeningToDelete, setScreeningToDelete] = useState<ScreeningListItem | null>(null);

	const isLoading = moviesQuery.isPending || screeningsQuery.isPending;

	if (isLoading) {
		return <PageLoading />;
	}

	const hasLoadingFailed = moviesQuery.isError || screeningsQuery.isError;

	if (hasLoadingFailed) {
		return <PageError message="We couldn't load the screenings. Please try again later." />;
	}

	const movies = moviesQuery.data.items;
	const movieTitles = new Map(movies.map(movie => [movie.id, movie.title]));
	const hasMovies = movies.length > 0;
	const hasScreenings = screeningsQuery.data.pageInfo.totalCount > 0;
	// Why the last delete was refused, shown in the confirmation dialog.
	const deleteErrorMessage = deleteScreening.isError ? getServerErrorMessage(deleteScreening.error) : undefined;

	const handleOpenAddScreeningFormClick = () => {
		setScreeningToEdit(undefined);
		setIsScreeningFormOpen(true);
	};

	const handleOpenEditScreeningFormClick = (screening: ScreeningListItem) => {
		setScreeningToEdit(screening);
		setIsScreeningFormOpen(true);
	};

	const handleCloseScreeningFormClose = () => setIsScreeningFormOpen(false);

	const handleAskToDeleteScreeningClick = (screening: ScreeningListItem) => {
		// Forget the previous screening's refusal message.
		deleteScreening.reset();
		setScreeningToDelete(screening);
	};
	const handleCloseDeleteDialogClose = () => setScreeningToDelete(null);
	const handleDeleteScreeningConfirm = (screening: ScreeningListItem) =>
		deleteScreening.mutate(screening.id, { onSuccess: handleCloseDeleteDialogClose });

	return (
		<main className='container mx-auto max-w-5xl space-y-8 px-4 py-6'>
			<AdminNav />
			<header className='flex flex-wrap items-end justify-between gap-4'>
				<PageTitle title='Screenings' description='Upcoming screenings, from today on, earliest first.' />
				<Button onClick={handleOpenAddScreeningFormClick} disabled={!hasMovies}>
					<Plus aria-hidden='true' />
					{ADD_SCREENING_LABEL}
				</Button>
			</header>

			{hasScreenings ? (
				<ScreeningTable
					screenings={screeningsQuery.data}
					movieTitles={movieTitles}
					isUpdating={screeningsQuery.isPlaceholderData}
					onPageChange={setPage}
					onEditClick={handleOpenEditScreeningFormClick}
					onDeleteClick={handleAskToDeleteScreeningClick}
				/>
			) : (
				<EmptyState
					icon={CalendarClock}
					title='No upcoming screenings'
					description={hasMovies ? 'Add a screening to put it in the programme.' : 'Add a film first.'}
				/>
			)}

			{isScreeningFormOpen && (
				<ScreeningFormDialog
					screening={screeningToEdit}
					movies={movies}
					onClose={handleCloseScreeningFormClose}
				/>
			)}

			{screeningToDelete && (
				<ConfirmDeleteDialog
					title={`Delete ${screeningToDelete.name}?`}
					description='Screenings with sold or reserved tickets cannot be deleted.'
					isPending={deleteScreening.isPending}
					errorMessage={deleteErrorMessage}
					onConfirm={() => handleDeleteScreeningConfirm(screeningToDelete)}
					onClose={handleCloseDeleteDialogClose}
				/>
			)}
		</main>
	);
};

export default AdminScreenings;
