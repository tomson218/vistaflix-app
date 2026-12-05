import { ArrowLeft } from 'lucide-react';
import { NavButtonLink } from '@/shared/components/NavButtonLink';

type BackLinkProps = {
	to: string;
	label: string;
};

// A quiet "← label" link back to a known page, at the top of a page.
export const BackLink = ({ to, label }: BackLinkProps) => (
	<nav>
		<NavButtonLink to={to} icon={ArrowLeft}>
			{label}
		</NavButtonLink>
	</nav>
);
