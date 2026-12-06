// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from '@/shared/components/Pagination/Pagination';
import { NEXT_PAGE_LABEL, pageLabel, PREVIOUS_PAGE_LABEL } from '@/shared/components/Pagination/paginationLabels';

const pageInfo = (page: number, totalPages: number) => ({
	page,
	pageSize: 12,
	totalCount: totalPages * 12,
	totalPages,
});

describe('Pagination', () => {
	it('renders nothing when everything fits on one page', () => {
		const { container: result } = render(<Pagination pageInfo={pageInfo(1, 1)} onPageChange={vi.fn()} />);

		expect(result).toBeEmptyDOMElement();
	});

	it('marks the current page', () => {
		render(<Pagination pageInfo={pageInfo(2, 3)} onPageChange={vi.fn()} />);

		const result = screen.getByRole('button', { current: 'page' });

		const expected = screen.getByRole('button', { name: pageLabel(2) });
		expect(result).toBe(expected);
	});

	it('disables Previous on the first page', () => {
		render(<Pagination pageInfo={pageInfo(1, 3)} onPageChange={vi.fn()} />);

		const result = screen.getByRole('button', { name: PREVIOUS_PAGE_LABEL });

		expect(result).toBeDisabled();
	});

	it('disables Next on the last page', () => {
		render(<Pagination pageInfo={pageInfo(3, 3)} onPageChange={vi.fn()} />);

		const result = screen.getByRole('button', { name: NEXT_PAGE_LABEL });

		expect(result).toBeDisabled();
	});

	it('asks for the page that was clicked', async () => {
		const onPageChange = vi.fn();
		render(<Pagination pageInfo={pageInfo(2, 3)} onPageChange={onPageChange} />);

		await userEvent.click(screen.getByRole('button', { name: pageLabel(3) }));
		await userEvent.click(screen.getByRole('button', { name: PREVIOUS_PAGE_LABEL }));

		const result = onPageChange.mock.calls;
		const expected = [[3], [1]];
		expect(result).toEqual(expected);
	});

	it('names the navigation for screen readers', () => {
		const label = 'Orders pages';
		render(<Pagination pageInfo={pageInfo(1, 2)} onPageChange={vi.fn()} label={label} />);

		const result = screen.getByRole('navigation', { name: label });

		expect(result).toBeInTheDocument();
	});
});
