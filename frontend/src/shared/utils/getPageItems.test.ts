import { describe, expect, it } from 'vitest';
import type { PageItem } from '@/shared/types/Pagination';
import { getPageItems } from '@/shared/utils/getPageItems';

// "1 … 4 5 6 … 10" instead of the full objects, so the expectations read like the UI.
const describeItems = (pageItems: PageItem[]) =>
	pageItems.map(pageItem => (pageItem.type === 'page' ? String(pageItem.page) : '…')).join(' ');

describe('getPageItems', () => {
	it('shows every page when there are only a few', () => {
		expect(describeItems(getPageItems(1, 3))).toBe('1 2 3');
	});

	it('shows the first and last page, the current page with its neighbours, and gaps between them', () => {
		expect(describeItems(getPageItems(5, 10))).toBe('1 … 4 5 6 … 10');
	});

	it('has no gap before the current page near the start', () => {
		expect(describeItems(getPageItems(2, 10))).toBe('1 2 3 … 10');
	});

	it('has no gap after the current page near the end', () => {
		expect(describeItems(getPageItems(10, 10))).toBe('1 … 9 10');
	});

	it('shows a single page', () => {
		expect(describeItems(getPageItems(1, 1))).toBe('1');
	});

	it('gives each gap its own key', () => {
		const gapKeys = getPageItems(5, 10).flatMap(pageItem => (pageItem.type === 'ellipsis' ? [pageItem.key] : []));

		expect(new Set(gapKeys).size).toBe(2);
	});
});
