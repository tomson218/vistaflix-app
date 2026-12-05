import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { PageInfo } from '@/shared/types/Pagination';
import { getPageItems } from '@/shared/utils/getPageItems';

type PaginationProps = {
	pageInfo: PageInfo;
	onPageChange: (page: number) => void;
	// Names the navigation for screen readers when a page has more than one paged list.
	label?: string;
};

// Previous / page numbers / Next links under a paged list. Renders nothing when everything fits on one page.
export const Pagination = ({ pageInfo, onPageChange, label = 'Pagination' }: PaginationProps) => {
	const { page: currentPage, totalPages } = pageInfo;
	const hasSeveralPages = totalPages > 1;

	if (!hasSeveralPages) {
		return null;
	}

	const isFirstPage = currentPage <= 1;
	const isLastPage = currentPage >= totalPages;

	return (
		<nav aria-label={label} className='flex items-center justify-center gap-1'>
			<Button
				variant='ghost'
				size='sm'
				disabled={isFirstPage}
				aria-label='Previous page'
				onClick={() => onPageChange(currentPage - 1)}>
				<ChevronLeft aria-hidden='true' />
				<span className='hidden sm:inline'>Previous</span>
			</Button>

			<ul className='flex items-center gap-1'>
				{getPageItems(currentPage, totalPages).map(pageItem => {
					if (pageItem.type === 'ellipsis') {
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

			<Button
				variant='ghost'
				size='sm'
				disabled={isLastPage}
				aria-label='Next page'
				onClick={() => onPageChange(currentPage + 1)}>
				<span className='hidden sm:inline'>Next</span>
				<ChevronRight aria-hidden='true' />
			</Button>
		</nav>
	);
};
