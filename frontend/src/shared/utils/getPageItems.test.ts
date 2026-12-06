import { describe, expect, it } from 'vitest';
import type { PageItem } from '@/shared/types/Pagination';
import { getPageItems } from '@/shared/utils/getPageItems';

// "1 … 4 5 6 … 10" instead of the full objects, so the expectations read like the UI.
const describeItems = (pageItems: PageItem[]) =>
	pageItems.map(pageItem => (pageItem.type === 'page' ? String(pageItem.page) : '…')).join(' ');

describe('getPageItems', () => {
	it('shows every page when there are only a few', () => {
		const result = describeItems(getPageItems(1, 3));

		const expected = '1 2 3';
		expect(result).toBe(expected);
	});

	it('shows the first and last page, the current page with its neighbours, and gaps between them', () => {
		const result = describeItems(getPageItems(5, 10));

		const expected = '1 … 4 5 6 … 10';
		expect(result).toBe(expected);
	});

	it('has no gap before the current page near the start', () => {
		const result = describeItems(getPageItems(2, 10));

		const expected = '1 2 3 … 10';
		expect(result).toBe(expected);
	});

	it('has no gap after the current page near the end', () => {
		const result = describeItems(getPageItems(10, 10));

		const expected = '1 … 9 10';
		expect(result).toBe(expected);
	});

	it('shows a single page', () => {
		const result = describeItems(getPageItems(1, 1));

		const expected = '1';
		expect(result).toBe(expected);
	});

	it('gives each gap its own key', () => {
		const gapKeys = getPageItems(5, 10).flatMap(pageItem => (pageItem.type === 'ellipsis' ? [pageItem.key] : []));

		const result = new Set(gapKeys).size;

		const expected = 2;
		expect(result).toBe(expected);
	});
});
