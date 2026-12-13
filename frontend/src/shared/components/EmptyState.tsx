import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

// Shown in place of a list that has no items yet.
export const EmptyState = ({
	icon: Icon,
	title,
	description,
	action,
}: {
	icon: LucideIcon;
	title: string;
	description: string;
	// Optional call to action, e.g. a link to the programme.
	action?: ReactNode;
}) => (
	<section className='flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/50 px-4 py-16 text-center'>
		<Icon aria-hidden='true' className='size-16 rounded-full bg-secondary p-4 text-primary' />
		<h2 className='text-xl font-semibold'>{title}</h2>
		<p className='max-w-sm text-sm text-muted-foreground'>{description}</p>
		{action}
	</section>
);
