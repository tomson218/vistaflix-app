import { useSearchParams } from 'react-router';
import { FIRST_PAGE, PAGE_SEARCH_PARAM } from '@/shared/constants/pagination';
import { pageParamSchema } from '@/shared/schemas/paginationSchema';
import type { PageSearchParam } from '@/shared/types/Pagination';

// The current page of a list, kept in the URL (?page=3) so refresh, back/forward and shared links keep it.
// Pages with more than one paged list give each list its own parameter name.
export const usePageParam = (paramName: PageSearchParam = PAGE_SEARCH_PARAM) => {
	const [searchParams, setSearchParams] = useSearchParams();
	const page = pageParamSchema.parse(searchParams.get(paramName) ?? FIRST_PAGE);

	const setPage = (nextPage: number) =>
		setSearchParams(currentParams => {
			const nextParams = new URLSearchParams(currentParams);
			const isFirstPage = nextPage === FIRST_PAGE;

			// The first page is the default, so it keeps the URL clean.
			if (isFirstPage) {
				nextParams.delete(paramName);
			} else {
				nextParams.set(paramName, String(nextPage));
			}

			return nextParams;
		});

	return [page, setPage] as const;
};
