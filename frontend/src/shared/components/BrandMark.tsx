import { cn } from '@/lib/utils';

type BrandMarkProps = {
	className?: string;
};

// The Vistaflix wordmark: a glowing projector "lens" dot followed by the name.
export const BrandMark = ({ className }: BrandMarkProps) => (
	<span
		className={cn('inline-flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight', className)}>
		<span
			aria-hidden='true'
			className='grid size-6 place-items-center rounded-full bg-primary shadow-[0_0_18px] shadow-primary/60'>
			<span className='size-2 rounded-full bg-primary-foreground' />
		</span>
		vistaflix
	</span>
);
