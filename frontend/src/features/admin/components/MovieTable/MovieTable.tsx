import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { RowActions } from '@/features/admin/components/RowActions/RowActions';
import type { MovieListItem } from '@/features/admin/types/Admin';
import type { MoviesResponse } from '@/features/movies/types/Movie';
import { Pagination } from '@/shared/components/Pagination/Pagination';
import { getGenreTitle } from '@/shared/utils/genres';

// One page of films with edit and delete buttons, and the page links under it.
export const MovieTable = ({
	movies,
	isUpdating,
	onPageChange,
	onEditClick,
	onDeleteClick,
}: {
	movies: MoviesResponse;
	// True while the next page loads.
	isUpdating: boolean;
	onPageChange: (page: number) => void;
	onEditClick: (movie: MovieListItem) => void;
	onDeleteClick: (movie: MovieListItem) => void;
}) => (
	<>
		<Table aria-busy={isUpdating}>
			<TableHeader>
				<TableRow>
					<TableHead>Title</TableHead>
					<TableHead>Genres</TableHead>
					<TableHead>Released</TableHead>
					<TableHead>Language</TableHead>
					<TableHead className='text-right'>Actions</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{movies.items.map(movie => (
					<TableRow key={movie.id}>
						<TableCell>
							<span className='block font-medium'>{movie.title}</span>
							<span className='block text-muted-foreground'>{movie.originalTitle}</span>
						</TableCell>
						<TableCell>{movie.genres.map(getGenreTitle).join(', ')}</TableCell>
						<TableCell>{new Date(movie.releaseDate).getUTCFullYear()}</TableCell>
						<TableCell className='uppercase'>{movie.originalLanguage}</TableCell>
						<TableCell>
							<RowActions
								itemName={movie.title}
								onEditClick={() => onEditClick(movie)}
								onDeleteClick={() => onDeleteClick(movie)}
							/>
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
		<Pagination pageInfo={movies.pageInfo} onPageChange={onPageChange} label='Films pages' />
	</>
);
