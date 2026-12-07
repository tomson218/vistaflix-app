// The account pages, as named in the header and in the links between them.
export type AccountLinkLabel = 'My tickets' | 'My orders' | 'My account' | 'Admin';

// A link to one account page.
export type AccountPageLink = {
	to: string;
	label: AccountLinkLabel;
};
