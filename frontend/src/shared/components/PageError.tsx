import type { LucideIcon } from 'lucide-react';
import { BackToProgrammeLink } from '@/shared/components/BackToProgrammeLink';
import { cn } from '@/lib/utils';

type PageErrorProps = {
	message: string;
	title?: string;
	icon?: LucideIcon;
	// "destructive" colours the icon red, for problems the user caused (e.g. a broken link).
	tone?: 'default' | 'destructive';
};

// Full-page error state with a way back to the programme.
export const PageError = ({
	message,
	title = 'Something went wrong',
	icon: Icon,
	tone = 'default',
}: PageErrorProps) => {
	const isDestructive = tone === 'destructive';

	return (
		<main className='flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center'>
			{Icon && (
				<Icon
					aria-hidden='true'
					className={cn('size-12', isDestructive ? 'text-destructive' : 'text-muted-foreground')}
				/>
			)}
			<h1 className='text-xl font-semibold'>{title}</h1>
			<p className='max-w-sm text-sm text-muted-foreground'>{message}</p>
			<BackToProgrammeLink variant='outline' />
		</main>
	);
};
