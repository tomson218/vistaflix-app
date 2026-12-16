import { ReceiptText, ShieldCheck, Ticket, UserRound, type LucideIcon } from 'lucide-react';
import { useIsAdmin } from '@/features/auth/hooks/useIsAdmin';
import { ADMIN_LABEL, MY_ACCOUNT_LABEL, MY_ORDERS_LABEL, MY_TICKETS_LABEL } from '@/shared/constants/navText';
import { ACCOUNT_PATH, ADMIN_MOVIES_PATH, ORDERS_PATH, TICKETS_PATH } from '@/shared/constants/routes';
import type { AccountPageLink } from '@/shared/types/AccountLink';

type AccountLink = AccountPageLink & {
	icon: LucideIcon;
};

const ACCOUNT_LINKS: AccountLink[] = [
	{ to: TICKETS_PATH, label: MY_TICKETS_LABEL, icon: Ticket },
	{ to: ORDERS_PATH, label: MY_ORDERS_LABEL, icon: ReceiptText },
	{ to: ACCOUNT_PATH, label: MY_ACCOUNT_LABEL, icon: UserRound },
];

const ADMIN_LINK: AccountLink = { to: ADMIN_MOVIES_PATH, label: ADMIN_LABEL, icon: ShieldCheck };

// The user's tickets, orders and account, plus the admin panel for admins: the header bar and the mobile menu.
export const useAccountLinks = () => {
	const isAdmin = useIsAdmin();

	return isAdmin ? [...ACCOUNT_LINKS, ADMIN_LINK] : ACCOUNT_LINKS;
};
