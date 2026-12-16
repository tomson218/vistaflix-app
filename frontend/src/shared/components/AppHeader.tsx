import { AccountNav } from '@/shared/components/AccountNav';
import { BrandMark } from '@/shared/components/BrandMark';
import { MobileMenu } from '@/shared/components/MobileMenu/MobileMenu';

// Top bar: the wordmark on the left; on the right the links to the user's tickets, orders and account and log out,
// in a row on wider screens and behind a hamburger button on phones.
export const AppHeader = () => (
	<header className='flex items-center justify-between gap-4'>
		<BrandMark />
		<AccountNav className='hidden md:flex' />
		<MobileMenu className='md:hidden' />
	</header>
);
