import { PaginationPageList } from '@/shared/components/Pagination/PaginationPageList';
import { PaginationStepButton } from '@/shared/components/Pagination/PaginationStepButton';
import type { PageInfo } from '@/shared/types/Pagination';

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
			<PaginationStepButton
				direction='previous'
				disabled={isFirstPage}
				onClick={() => onPageChange(currentPage - 1)}
			/>

			<PaginationPageList currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />

			<PaginationStepButton
				direction='next'
				disabled={isLastPage}
				onClick={() => onPageChange(currentPage + 1)}
			/>
		</nav>
	);
};
