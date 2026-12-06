import { Fragment } from 'react';
import { Mail, Phone, UserRound, type LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { User } from '@/features/users/types/User';

type ProfileField = {
	label: string;
	value: string;
	icon: LucideIcon;
};

const NOT_GIVEN = 'Not given';

const getProfileFields = (user: User): ProfileField[] => [
	{ label: 'Name', value: `${user.firstName} ${user.lastName}`.trim() || NOT_GIVEN, icon: UserRound },
	{ label: 'E-mail', value: user.email, icon: Mail },
	{ label: 'Phone', value: user.phoneNumber || NOT_GIVEN, icon: Phone },
];

// The user's contact details as a list of label/value pairs.
export const ProfileDetails = ({ user }: { user: User }) => (
	<Card>
		<CardContent>
			<dl className='grid grid-cols-[auto_1fr] gap-x-6 gap-y-4'>
				{getProfileFields(user).map(({ label, value, icon: Icon }) => (
					<Fragment key={label}>
						<dt className='flex items-center gap-3 text-sm text-muted-foreground'>
							<Icon aria-hidden='true' className='size-5 shrink-0' />
							{label}
						</dt>
						<dd className='min-w-0 font-medium break-words'>{value}</dd>
					</Fragment>
				))}
			</dl>
		</CardContent>
	</Card>
);
