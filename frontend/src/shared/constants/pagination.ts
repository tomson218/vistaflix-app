import type { PageSearchParam } from '@/shared/types/Pagination';

export const FIRST_PAGE = 1;

// Items per page for every paged list (matches the API default).
export const DEFAULT_PAGE_SIZE = 12;

// The most items the API returns in one page, e.g. every film for a picker.
export const MAX_PAGE_SIZE = 100;

// The URL parameter that holds the current page (?page=2).
export const PAGE_SEARCH_PARAM: PageSearchParam = 'page';
