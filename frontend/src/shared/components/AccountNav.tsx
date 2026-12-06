import { ReceiptText, Ticket, UserRound, type LucideIcon } from 'lucide-react';
import { LogoutButton } from '@/features/auth/components/LogoutButton/LogoutButton';
import { NavButtonLink } from '@/shared/components/NavButtonLink';
import { ACCOUNT_PATH, ORDERS_PATH, TICKETS_PATH } from '@/shared/constants/routes';
import type { AccountPageLink } from '@/shared/types/AccountLink';

type AccountLink = AccountPageLink & {
	icon: LucideIcon;
};

const ACCOUNT_LINKS: AccountLink[] = [
	{ to: TICKETS_PATH, label: 'My tickets', icon: Ticket },
	{ to: ORDERS_PATH, label: 'My orders', icon: ReceiptText },
	{ to: ACCOUNT_PATH, label: 'My account', icon: UserRound },
];

// Links to the user's tickets, orders and account, and the log-out button.
export const AccountNav = () => (
	<nav aria-label='Your account' className='flex flex-wrap items-center gap-2'>
		{ACCOUNT_LINKS.map(({ to, label, icon }) => (
			<NavButtonLink key={to} to={to} icon={icon}>
				{label}
			</NavButtonLink>
		))}
		<LogoutButton />
	</nav>
);
