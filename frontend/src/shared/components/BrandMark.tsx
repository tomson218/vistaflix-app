import { cn } from '@/lib/utils';

// The Vistaflix wordmark: a projector "lens" dot followed by the name.
export const BrandMark = ({ className }: { className?: string }) => (
	<span
		className={cn('inline-flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight', className)}>
		<span aria-hidden='true' className='grid size-6 place-items-center rounded-full bg-primary'>
			<span className='size-2 rounded-full bg-primary-foreground' />
		</span>
		vistaflix
	</span>
);
