import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

type PaginationStepButtonProps = {
	direction: 'previous' | 'next';
	disabled: boolean;
	onClick: () => void;
};

// "‹ Previous" or "Next ›" next to the page numbers; the words are hidden on phones.
export const PaginationStepButton = ({ direction, disabled, onClick }: PaginationStepButtonProps) => {
	const isPrevious = direction === 'previous';
	const label = isPrevious ? 'Previous' : 'Next';

	return (
		<Button variant='ghost' size='sm' disabled={disabled} aria-label={`${label} page`} onClick={onClick}>
			{isPrevious && <ChevronLeft aria-hidden='true' />}
			<span className='hidden sm:inline'>{label}</span>
			{!isPrevious && <ChevronRight aria-hidden='true' />}
		</Button>
	);
};
