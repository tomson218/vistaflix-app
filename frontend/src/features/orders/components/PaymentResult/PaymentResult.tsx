import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type PaymentResultProps = {
	icon: LucideIcon;
	title: string;
	children: ReactNode;
	// Links or buttons for what to do next.
	actions: ReactNode;
	tone?: 'success' | 'neutral' | 'destructive';
};

const ICON_TONES = {
	success: 'bg-primary/10 text-primary',
	neutral: 'bg-secondary text-muted-foreground',
	destructive: 'bg-destructive/10 text-destructive',
};

// The page the user lands on after Stripe: a large icon, what happened, and where to go next.
export const PaymentResult = ({ icon: Icon, title, children, actions, tone = 'neutral' }: PaymentResultProps) => (
	<main className='flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center'>
		<Icon aria-hidden='true' className={cn('size-16 rounded-full p-4', ICON_TONES[tone])} />
		<h1 className='text-2xl font-bold tracking-tight'>{title}</h1>
		<section className='max-w-md space-y-1 text-sm text-muted-foreground'>{children}</section>
		<nav className='flex flex-wrap justify-center gap-2 pt-2'>{actions}</nav>
	</main>
);
