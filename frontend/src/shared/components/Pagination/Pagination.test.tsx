// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from '@/shared/components/Pagination/Pagination';

const pageInfo = (page: number, totalPages: number) => ({
	page,
	pageSize: 12,
	totalCount: totalPages * 12,
	totalPages,
});

describe('Pagination', () => {
	it('renders nothing when everything fits on one page', () => {
		const { container } = render(<Pagination pageInfo={pageInfo(1, 1)} onPageChange={vi.fn()} />);

		expect(container).toBeEmptyDOMElement();
	});

	it('marks the current page', () => {
		render(<Pagination pageInfo={pageInfo(2, 3)} onPageChange={vi.fn()} />);

		expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
		expect(screen.getByRole('button', { name: 'Page 1' })).not.toHaveAttribute('aria-current');
	});

	it('disables Previous on the first page and Next on the last', () => {
		const { rerender } = render(<Pagination pageInfo={pageInfo(1, 3)} onPageChange={vi.fn()} />);

		expect(screen.getByRole('button', { name: 'Go to previous page' })).toBeDisabled();
		expect(screen.getByRole('button', { name: 'Go to next page' })).toBeEnabled();

		rerender(<Pagination pageInfo={pageInfo(3, 3)} onPageChange={vi.fn()} />);

		expect(screen.getByRole('button', { name: 'Go to next page' })).toBeDisabled();
	});

	it('asks for the page that was clicked', async () => {
		const onPageChange = vi.fn();
		render(<Pagination pageInfo={pageInfo(2, 3)} onPageChange={onPageChange} />);

		await userEvent.click(screen.getByRole('button', { name: 'Page 3' }));
		await userEvent.click(screen.getByRole('button', { name: 'Go to previous page' }));

		expect(onPageChange.mock.calls).toEqual([[3], [1]]);
	});

	it('names the navigation for screen readers', () => {
		render(<Pagination pageInfo={pageInfo(1, 2)} onPageChange={vi.fn()} label='Orders pages' />);

		expect(screen.getByRole('navigation', { name: 'Orders pages' })).toBeInTheDocument();
	});
});
