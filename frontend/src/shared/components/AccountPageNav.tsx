import { ArrowLeft } from 'lucide-react';
import { AccountNav } from '@/shared/components/AccountNav';
import { MobileMenu } from '@/shared/components/MobileMenu/MobileMenu';
import { NavButtonLink } from '@/shared/components/NavButtonLink';
import { HOME_PATH } from '@/shared/constants/routes';

// Top of the account pages: back to the programme on the left; on the right every account page, the current one
// highlighted, and log out. The same bar and hamburger menu as the programme's header, so nothing changes from page
// to page: a row on wider screens, behind the hamburger button on phones.
export const AccountPageNav = () => (
	<header className='flex items-center justify-between gap-2'>
		<NavButtonLink to={HOME_PATH} icon={ArrowLeft}>
			Programme
		</NavButtonLink>
		<AccountNav className='hidden md:flex' />
		<MobileMenu className='md:hidden' />
	</header>
);
