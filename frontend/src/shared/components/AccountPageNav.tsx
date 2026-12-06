import { ArrowLeft } from 'lucide-react';
import { NavButtonLink } from '@/shared/components/NavButtonLink';
import { HOME_PATH } from '@/shared/constants/routes';

type PageLink = {
	to: string;
	label: string;
};

// Top of the account pages: back to the programme, then links to the sibling pages.
export const AccountPageNav = ({ links }: { links: PageLink[] }) => (
	<nav className='flex flex-wrap gap-2'>
		<NavButtonLink to={HOME_PATH} icon={ArrowLeft}>
			Programme
		</NavButtonLink>
		{links.map(({ to, label }) => (
			<NavButtonLink key={to} to={to}>
				{label}
			</NavButtonLink>
		))}
	</nav>
);
