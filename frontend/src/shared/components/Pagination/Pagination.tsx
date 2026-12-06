import {
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	Pagination as PaginationNav,
	PaginationPrevious,
} from '@/components/ui/pagination';
import type { PageInfo } from '@/shared/types/Pagination';
import { getPageItems } from '@/shared/utils/getPageItems';

type PaginationProps = {
	pageInfo: PageInfo;
	onPageChange: (page: number) => void;
	// Names the navigation for screen readers when a page has more than one paged list.
	label?: string;
};

// Previous / page numbers / Next under a paged list, with "…" where pages are skipped, e.g. 1 … 4 5 6 … 10.
// Renders nothing when everything fits on one page.
export const Pagination = ({ pageInfo, onPageChange, label = 'Pagination' }: PaginationProps) => {
	const { page: currentPage, totalPages } = pageInfo;
	const hasSeveralPages = totalPages > 1;

	if (!hasSeveralPages) {
		return null;
	}

	const isFirstPage = currentPage <= 1;
	const isLastPage = currentPage >= totalPages;

	return (
		<PaginationNav aria-label={label}>
			<PaginationContent>
				<PaginationItem>
					<PaginationPrevious disabled={isFirstPage} onClick={() => onPageChange(currentPage - 1)} />
				</PaginationItem>

				{getPageItems(currentPage, totalPages).map(pageItem => {
					const isEllipsis = pageItem.type === 'ellipsis';

					if (isEllipsis) {
						return (
							<PaginationItem key={pageItem.key}>
								<PaginationEllipsis />
							</PaginationItem>
						);
					}

					const isCurrentPage = pageItem.page === currentPage;

					return (
						<PaginationItem key={pageItem.page}>
							<PaginationLink
								isActive={isCurrentPage}
								aria-label={`Page ${pageItem.page}`}
								onClick={() => onPageChange(pageItem.page)}>
								{pageItem.page}
							</PaginationLink>
						</PaginationItem>
					);
				})}

				<PaginationItem>
					<PaginationNext disabled={isLastPage} onClick={() => onPageChange(currentPage + 1)} />
				</PaginationItem>
			</PaginationContent>
		</PaginationNav>
	);
};
