import { useState } from 'react';
import { Clapperboard, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDeleteMovieMutation } from '@/features/admin/api/mutations/useDeleteMovieMutation';
import { AdminNav } from '@/features/admin/components/AdminNav/AdminNav';
import { ADD_FILM_LABEL } from '@/features/admin/constants/adminText';
import { ConfirmDeleteDialog } from '@/features/admin/components/ConfirmDeleteDialog/ConfirmDeleteDialog';
import { MovieFormDialog } from '@/features/admin/components/MovieFormDialog/MovieFormDialog';
import { MovieTable } from '@/features/admin/components/MovieTable/MovieTable';
import type { MovieListItem } from '@/features/admin/types/Admin';
import { useGetAllMoviesQuery } from '@/features/movies/api/queries/useGetAllMoviesQuery';
import { EmptyState } from '@/shared/components/EmptyState';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { PageTitle } from '@/shared/components/PageTitle';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination';
import { usePageParam } from '@/shared/hooks/usePageParam';
import { getServerErrorMessage } from '@/shared/utils/getServerErrorMessage';

const AdminMovies = () => {
	const [page, setPage] = usePageParam();
	const moviesQuery = useGetAllMoviesQuery({ page, pageSize: DEFAULT_PAGE_SIZE });
	const deleteMovie = useDeleteMovieMutation();
	const [isMovieFormOpen, setIsMovieFormOpen] = useState(false);
	// The film being edited; undefined while adding a new one.
	const [movieToEdit, setMovieToEdit] = useState<MovieListItem>();
	const [movieToDelete, setMovieToDelete] = useState<MovieListItem | null>(null);

	if (moviesQuery.isPending) {
		return <PageLoading />;
	}

	if (moviesQuery.isError) {
		return <PageError message="We couldn't load the films. Please try again later." />;
	}

	const hasMovies = moviesQuery.data.pageInfo.totalCount > 0;
	// Why the last delete was refused, shown in the confirmation dialog.
	const deleteErrorMessage = deleteMovie.isError ? getServerErrorMessage(deleteMovie.error) : undefined;

	const handleOpenAddMovieFormClick = () => {
		setMovieToEdit(undefined);
		setIsMovieFormOpen(true);
	};

	const handleOpenEditMovieFormClick = (movie: MovieListItem) => {
		setMovieToEdit(movie);
		setIsMovieFormOpen(true);
	};

	const handleCloseMovieFormClose = () => setIsMovieFormOpen(false);

	const handleAskToDeleteMovieClick = (movie: MovieListItem) => {
		// Forget the previous film's refusal message.
		deleteMovie.reset();
		setMovieToDelete(movie);
	};
	const handleCloseDeleteDialogClose = () => setMovieToDelete(null);
	const handleDeleteMovieConfirm = (movie: MovieListItem) =>
		deleteMovie.mutate(movie.id, { onSuccess: handleCloseDeleteDialogClose });

	return (
		<main className='container mx-auto max-w-5xl space-y-8 px-4 py-6'>
			<AdminNav />
			<header className='flex flex-wrap items-end justify-between gap-4'>
				<PageTitle title='Films' description='The films you can schedule screenings for.' />
				<Button onClick={handleOpenAddMovieFormClick}>
					<Plus aria-hidden='true' />
					{ADD_FILM_LABEL}
				</Button>
			</header>

			{hasMovies ? (
				<MovieTable
					movies={moviesQuery.data}
					isUpdating={moviesQuery.isPlaceholderData}
					onPageChange={setPage}
					onEditClick={handleOpenEditMovieFormClick}
					onDeleteClick={handleAskToDeleteMovieClick}
				/>
			) : (
				<EmptyState
					icon={Clapperboard}
					title='No films yet'
					description='Add a film to start scheduling screenings.'
				/>
			)}

			{isMovieFormOpen && <MovieFormDialog movie={movieToEdit} onClose={handleCloseMovieFormClose} />}

			{movieToDelete && (
				<ConfirmDeleteDialog
					title={`Delete ${movieToDelete.title}?`}
					description='Its screenings are deleted too. Films with sold or reserved tickets cannot be deleted.'
					isPending={deleteMovie.isPending}
					errorMessage={deleteErrorMessage}
					onConfirm={() => handleDeleteMovieConfirm(movieToDelete)}
					onClose={handleCloseDeleteDialogClose}
				/>
			)}
		</main>
	);
};

export default AdminMovies;
