export type { PageInfo } from '@/api/generated';

// One entry of the page links: a page number, or a gap ("…") between page numbers.
export type PageItem = { type: 'page'; page: number } | { type: 'ellipsis'; key: string };
