import * as React from 'react';
import { cn } from 'cn';

import { Button } from '@/components/ui/button';
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from 'lucide-react';

function Pagination({ className, ...props }: React.ComponentProps<'nav'>) {
	return (
		<nav
			role='navigation'
			aria-label='pagination'
			data-slot='pagination'
			className={cn('mx-auto flex w-full justify-center', className)}
			{...props}
		/>
	);
}

function PaginationContent({ className, ...props }: React.ComponentProps<'ul'>) {
	return <ul data-slot='pagination-content' className={cn('flex items-center gap-0.5', className)} {...props} />;
}

function PaginationItem({ ...props }: React.ComponentProps<'li'>) {
	return <li data-slot='pagination-item' {...props} />;
}

// A button rather than a link: the app changes pages through state, not URLs.
type PaginationLinkProps = {
	isActive?: boolean;
} & React.ComponentProps<typeof Button>;

function PaginationLink({ className, isActive, size = 'icon', ...props }: PaginationLinkProps) {
	return (
		<Button
			variant={isActive ? 'outline' : 'ghost'}
			size={size}
			// Without the grey fill of disabled buttons, which made "Previous" stand out more than the current page.
			className={cn(
				'max-md:min-w-11 disabled:border-transparent disabled:bg-transparent disabled:opacity-60',
				className,
			)}
			aria-current={isActive ? 'page' : undefined}
			data-slot='pagination-link'
			data-active={isActive}
			{...props}
		/>
	);
}

function PaginationPrevious({
	className,
	text = 'Previous',
	...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
	return (
		<PaginationLink aria-label='Go to previous page' size='default' className={cn('pl-1.5!', className)} {...props}>
			<ChevronLeftIcon data-icon='inline-start' />
			<span className='hidden sm:block'>{text}</span>
		</PaginationLink>
	);
}

function PaginationNext({
	className,
	text = 'Next',
	...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
	return (
		<PaginationLink aria-label='Go to next page' size='default' className={cn('pr-1.5!', className)} {...props}>
			<span className='hidden sm:block'>{text}</span>
			<ChevronRightIcon data-icon='inline-end' />
		</PaginationLink>
	);
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<'span'>) {
	return (
		<span
			aria-hidden
			data-slot='pagination-ellipsis'
			className={cn("flex size-8 items-center justify-center [&_svg:not([class*='size-'])]:size-4", className)}
			{...props}>
			<MoreHorizontalIcon />
			<span className='sr-only'>More pages</span>
		</span>
	);
}

export {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
};
