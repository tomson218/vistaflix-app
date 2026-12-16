import type { ADMIN_LABEL, MY_ACCOUNT_LABEL, MY_ORDERS_LABEL, MY_TICKETS_LABEL } from '@/shared/constants/navText';

// The account pages, as named in the header and in the links between them.
type AccountLinkLabel = typeof MY_TICKETS_LABEL | typeof MY_ORDERS_LABEL | typeof MY_ACCOUNT_LABEL | typeof ADMIN_LABEL;

// A link to one account page.
export type AccountPageLink = {
	to: string;
	label: AccountLinkLabel;
};
