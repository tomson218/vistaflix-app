export type { PageInfo } from '@/api/generated';

// A link to one page.
export type PageLink = { type: 'page'; page: number };

// A gap ("…") between page numbers; the key keeps two gaps apart in a list.
export type PageGap = { type: 'ellipsis'; key: string };

// One entry of the page links.
export type PageItem = PageLink | PageGap;
