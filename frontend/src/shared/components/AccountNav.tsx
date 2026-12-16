import { LogoutButton } from '@/features/auth/components/LogoutButton/LogoutButton';
import { cn } from '@/lib/utils';
import { NavButtonLink } from '@/shared/components/NavButtonLink';
import { ACCOUNT_NAV_LABEL } from '@/shared/constants/navText';
import { useAccountLinks } from '@/shared/hooks/useAccountLinks';

// Links to the user's tickets, orders and account (plus the admin panel for admins), and the log-out button, in a row.
export const AccountNav = ({
	// E.g. "hidden md:flex", to show the bar only on wider screens.
	className,
}: {
	className?: string;
}) => {
	const links = useAccountLinks();

	return (
		<nav aria-label={ACCOUNT_NAV_LABEL} className={cn('flex flex-wrap items-center gap-2', className)}>
			{links.map(({ to, label, icon }) => (
				<NavButtonLink key={to} to={to} icon={icon}>
					{label}
				</NavButtonLink>
			))}
			<LogoutButton />
		</nav>
	);
};
