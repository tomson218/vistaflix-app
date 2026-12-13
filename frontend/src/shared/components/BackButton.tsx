import { useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PREVIOUS_PAGE = -1;

// "← Back" to wherever the user came from (browser history), for pages reached from several places.
export const BackButton = ({ className }: { className?: string }) => {
	const navigate = useNavigate();

	return (
		<nav className={className}>
			<Button
				variant='ghost'
				size='sm'
				onClick={() => navigate(PREVIOUS_PAGE)}
				className='gap-2 text-muted-foreground hover:text-foreground'>
				<ArrowLeft aria-hidden='true' className='size-4' /> Back
			</Button>
		</nav>
	);
};
