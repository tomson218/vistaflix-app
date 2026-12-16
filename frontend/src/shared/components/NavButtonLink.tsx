import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import type { LucideIcon } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// A quiet, button-shaped link for the navigation bars at the top of pages. The link to the page being shown is
// highlighted and marked with aria-current="page" (NavLink does both), so every menu can list all its pages.
export const NavButtonLink = ({
	to,
	children,
	icon: Icon,
	className,
	onClick,
}: {
	to: string;
	children: ReactNode;
	// Shown before the label.
	icon?: LucideIcon;
	className?: string;
	onClick?: () => void;
}) => (
	<NavLink
		to={to}
		end
		className={({ isActive }) =>
			cn(buttonVariants({ variant: isActive ? 'secondary' : 'ghost', size: 'sm' }), className)
		}
		onClick={onClick}>
		{Icon && <Icon aria-hidden='true' />}
		{children}
	</NavLink>
);
