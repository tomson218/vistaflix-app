import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { LucideIcon } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

type NavButtonLinkProps = {
	to: string;
	children: ReactNode;
	// Shown before the label.
	icon?: LucideIcon;
};

// A quiet, button-shaped link for the navigation bars at the top of pages.
export const NavButtonLink = ({ to, children, icon: Icon }: NavButtonLinkProps) => (
	<Link to={to} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
		{Icon && <Icon aria-hidden='true' />}
		{children}
	</Link>
);
