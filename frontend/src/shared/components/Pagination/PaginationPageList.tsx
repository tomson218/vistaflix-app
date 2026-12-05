import { MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getPageItems } from '@/shared/utils/getPageItems';

type PaginationPageListProps = {
	currentPage: number;
	totalPages: number;
	onPageChange: (page: number) => void;
};

// The page numbers, with "…" where pages are skipped, e.g. 1 … 4 5 6 … 10. The current page is highlighted.
export const PaginationPageList = ({ currentPage, totalPages, onPageChange }: PaginationPageListProps) => (
	<ul className='flex items-center gap-1'>
		{getPageItems(currentPage, totalPages).map(pageItem => {
			const isEllipsis = pageItem.type === 'ellipsis';

			if (isEllipsis) {
				return (
					<li key={pageItem.key} aria-hidden='true' className='px-1 text-muted-foreground'>
						<MoreHorizontal className='size-4' />
					</li>
				);
			}

			const isCurrentPage = pageItem.page === currentPage;

			return (
				<li key={pageItem.page}>
					<Button
						variant={isCurrentPage ? 'default' : 'ghost'}
						size='icon-sm'
						aria-label={`Page ${pageItem.page}`}
						aria-current={isCurrentPage ? 'page' : undefined}
						onClick={() => onPageChange(pageItem.page)}>
						{pageItem.page}
					</Button>
				</li>
			);
		})}
	</ul>
);
