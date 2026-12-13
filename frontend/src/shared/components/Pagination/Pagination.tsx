import {
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	Pagination as PaginationNav,
	PaginationPrevious,
} from '@/components/ui/pagination';
import { NEXT_PAGE_LABEL, pageLabel, PREVIOUS_PAGE_LABEL } from '@/shared/components/Pagination/paginationLabels';
import type { PageInfo } from '@/shared/types/Pagination';
import { getPageItems } from '@/shared/utils/getPageItems';

// Previous / page numbers / Next under a paged list, with "…" where pages are skipped, e.g. 1 … 4 5 6 … 10.
// Renders nothing when everything fits on one page.
export const Pagination = ({
	pageInfo,
	onPageChange,
	label = 'Pagination',
}: {
	pageInfo: PageInfo;
	onPageChange: (page: number) => void;
	// Names the navigation for screen readers when a page has more than one paged list.
	label?: string;
}) => {
	const { page: currentPage, totalPages } = pageInfo;
	const hasSeveralPages = totalPages > 1;

	if (!hasSeveralPages) {
		return null;
	}

	const isFirstPage = currentPage <= 1;
	const isLastPage = currentPage >= totalPages;
	const pageItems = getPageItems(currentPage, totalPages);

	return (
		<PaginationNav aria-label={label}>
			<PaginationContent>
				<PaginationItem>
					<PaginationPrevious
						aria-label={PREVIOUS_PAGE_LABEL}
						disabled={isFirstPage}
						onClick={() => onPageChange(currentPage - 1)}
					/>
				</PaginationItem>

				{pageItems.map(pageItem => {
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
								aria-label={pageLabel(pageItem.page)}
								onClick={() => onPageChange(pageItem.page)}>
								{pageItem.page}
							</PaginationLink>
						</PaginationItem>
					);
				})}

				<PaginationItem>
					<PaginationNext
						aria-label={NEXT_PAGE_LABEL}
						disabled={isLastPage}
						onClick={() => onPageChange(currentPage + 1)}
					/>
				</PaginationItem>
			</PaginationContent>
		</PaginationNav>
	);
};
