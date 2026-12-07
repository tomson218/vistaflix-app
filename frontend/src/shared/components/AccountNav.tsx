import { ReceiptText, ShieldCheck, Ticket, UserRound, type LucideIcon } from 'lucide-react';
import { LogoutButton } from '@/features/auth/components/LogoutButton/LogoutButton';
import { useIsAdmin } from '@/features/auth/hooks/useIsAdmin';
import { NavButtonLink } from '@/shared/components/NavButtonLink';
import { ACCOUNT_PATH, ADMIN_MOVIES_PATH, ORDERS_PATH, TICKETS_PATH } from '@/shared/constants/routes';
import type { AccountPageLink } from '@/shared/types/AccountLink';

type AccountLink = AccountPageLink & {
	icon: LucideIcon;
};

const ACCOUNT_LINKS: AccountLink[] = [
	{ to: TICKETS_PATH, label: 'My tickets', icon: Ticket },
	{ to: ORDERS_PATH, label: 'My orders', icon: ReceiptText },
	{ to: ACCOUNT_PATH, label: 'My account', icon: UserRound },
];

const ADMIN_LINK: AccountLink = { to: ADMIN_MOVIES_PATH, label: 'Admin', icon: ShieldCheck };

// Links to the user's tickets, orders and account (plus the admin panel for admins), and the log-out button.
export const AccountNav = () => {
	const isAdmin = useIsAdmin();
	const links = isAdmin ? [...ACCOUNT_LINKS, ADMIN_LINK] : ACCOUNT_LINKS;

	return (
		<nav aria-label='Your account' className='flex flex-wrap items-center gap-2'>
			{links.map(({ to, label, icon }) => (
				<NavButtonLink key={to} to={to} icon={icon}>
					{label}
				</NavButtonLink>
			))}
			<LogoutButton />
		</nav>
	);
};
