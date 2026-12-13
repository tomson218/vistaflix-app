export type { PageInfo } from '@/api/generated';

// The URL parameters that hold a list's page: "page" by default, one per list on pages with two lists.
export type PageSearchParam = 'page' | 'upcomingPage' | 'pastPage';

// A link to one page.
export type PageLink = { type: 'page'; page: number };

// A gap ("…") between page numbers; the key keeps two gaps apart in a list.
export type PageGap = { type: 'ellipsis'; key: string };

// One entry of the page links.
export type PageItem = PageLink | PageGap;
