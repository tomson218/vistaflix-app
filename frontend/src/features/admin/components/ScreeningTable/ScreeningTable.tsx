import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { RowActions } from '@/features/admin/components/RowActions/RowActions';
import type { MovieListItem, ScreeningListItem } from '@/features/admin/types/Admin';
import type { MovieScreeningsResponse } from '@/features/movieScreenings/types/MovieScreening';
import { Pagination } from '@/shared/components/Pagination/Pagination';
import { formatShortDayMonth, formatTime } from '@/shared/utils/formatDate';
import { formatPrice } from '@/shared/utils/formatPrice';

// One page of screenings with their film, edit and delete buttons, and the page links under it.
export const ScreeningTable = ({
	screenings,
	movieTitles,
	isUpdating,
	onPageChange,
	onEditClick,
	onDeleteClick,
}: {
	screenings: MovieScreeningsResponse;
	movieTitles: Map<MovieListItem['id'], MovieListItem['title']>;
	// True while the next page loads.
	isUpdating: boolean;
	onPageChange: (page: number) => void;
	onEditClick: (screening: ScreeningListItem) => void;
	onDeleteClick: (screening: ScreeningListItem) => void;
}) => (
	<>
		<Table aria-busy={isUpdating}>
			<TableHeader>
				<TableRow>
					<TableHead>Starts</TableHead>
					<TableHead>Film</TableHead>
					<TableHead>Screening</TableHead>
					<TableHead>Hall</TableHead>
					<TableHead>Price</TableHead>
					<TableHead className='text-right'>Actions</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{screenings.items.map(screening => {
					const startsAt = new Date(screening.screeningDateTime);
					const itemName = `${screening.name} on ${formatShortDayMonth(startsAt)} at ${formatTime(startsAt)}`;

					return (
						<TableRow key={screening.id}>
							<TableCell>
								<time dateTime={screening.screeningDateTime}>
									{formatShortDayMonth(startsAt)}, {formatTime(startsAt)}
								</time>
							</TableCell>
							<TableCell>{movieTitles.get(screening.movieId)}</TableCell>
							<TableCell>{screening.name}</TableCell>
							<TableCell>{screening.cinemaHall}</TableCell>
							<TableCell>{formatPrice(screening.ticketPrice)}</TableCell>
							<TableCell>
								<RowActions
									itemName={itemName}
									onEditClick={() => onEditClick(screening)}
									onDeleteClick={() => onDeleteClick(screening)}
								/>
							</TableCell>
						</TableRow>
					);
				})}
			</TableBody>
		</Table>
		<Pagination pageInfo={screenings.pageInfo} onPageChange={onPageChange} label='Screenings pages' />
	</>
);
