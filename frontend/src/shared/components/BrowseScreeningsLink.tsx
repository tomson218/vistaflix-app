import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { HOME_PATH } from '@/shared/constants/routes';

// The way out of an empty list: back to the programme.
export const BrowseScreeningsLink = () => (
	<Link to={HOME_PATH} className={buttonVariants()}>
		Browse screenings
	</Link>
);
