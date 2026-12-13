import { CalendarClock, Clapperboard, type LucideIcon } from 'lucide-react';
import { BackToProgrammeLink } from '@/shared/components/BackToProgrammeLink';
import { NavButtonLink } from '@/shared/components/NavButtonLink';
import { ADMIN_MOVIES_PATH, ADMIN_SCREENINGS_PATH } from '@/shared/constants/routes';

type AdminLink = { to: string; label: 'Films' | 'Screenings'; icon: LucideIcon };

const ADMIN_LINKS: AdminLink[] = [
	{ to: ADMIN_MOVIES_PATH, label: 'Films', icon: Clapperboard },
	{ to: ADMIN_SCREENINGS_PATH, label: 'Screenings', icon: CalendarClock },
];

// Switches between the admin pages, with a way back to the programme.
export const AdminNav = () => (
	<nav aria-label='Admin panel' className='flex flex-wrap items-center justify-between gap-2'>
		<ul className='flex flex-wrap gap-2'>
			{ADMIN_LINKS.map(({ to, label, icon }) => (
				<li key={to}>
					<NavButtonLink to={to} icon={icon}>
						{label}
					</NavButtonLink>
				</li>
			))}
		</ul>
		<BackToProgrammeLink variant='outline' />
	</nav>
);
