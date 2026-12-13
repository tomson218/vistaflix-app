import type { PageGap, PageItem, PageLink } from '@/shared/types/Pagination';
import { range } from '@/shared/utils/range';

// How many page numbers to show on each side of the current page.
const SIBLING_COUNT = 1;

// The page links to show: the first and last page, the current page with its neighbours,
// and "…" where pages are skipped. E.g. page 5 of 10 -> 1 … 4 5 6 … 10.
export const getPageItems = (currentPage: number, totalPages: number): PageItem[] => {
	const allPages = range(totalPages).map(index => index + 1);

	const isShown = (page: number) => {
		const isFirstOrLast = page === 1 || page === totalPages;
		const isNearCurrent = Math.abs(page - currentPage) <= SIBLING_COUNT;

		return isFirstOrLast || isNearCurrent;
	};

	const shownPages = allPages.filter(isShown);

	return shownPages.flatMap((page, index): PageItem[] => {
		const previousPage = shownPages[index - 1];
		const hasPreviousPage = previousPage !== undefined;
		const isAfterSkippedPages = hasPreviousPage && page - previousPage > 1;
		const pageLink: PageLink = { type: 'page', page };
		const pageGap: PageGap = { type: 'ellipsis', key: `ellipsis-before-${page}` };

		return isAfterSkippedPages ? [pageGap, pageLink] : [pageLink];
	});
};
