import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { HOME_PATH } from '@/shared/constants/routes';

// "← Back to the programme", for error states.
export const BackToProgrammeLink = ({
	variant = 'default',
	className,
}: {
	variant?: 'default' | 'outline';
	className?: string;
}) => (
	<Link to={HOME_PATH} className={cn(buttonVariants({ variant }), 'gap-2', className)}>
		<ArrowLeft aria-hidden='true' className='size-4' /> Back to the programme
	</Link>
);
