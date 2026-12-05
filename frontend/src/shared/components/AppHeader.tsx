import { AccountNav } from '@/shared/components/AccountNav';
import { BrandMark } from '@/shared/components/BrandMark';

// Top bar: the wordmark on the left, links to the user's tickets, orders and account, and log out on the right.
export const AppHeader = () => (
	<header className='flex flex-wrap items-center justify-between gap-4'>
		<BrandMark />
		<AccountNav />
	</header>
);
