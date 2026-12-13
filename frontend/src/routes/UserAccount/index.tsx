import { useMeQuery } from '@/features/auth/api/queries/useMeQuery';
import { useGetUserByIdQuery } from '@/features/users/api/queries/useGetUserByIdQuery';
import { ProfileDetails } from '@/features/users/components/ProfileDetails/ProfileDetails';
import { AccountPageNav } from '@/shared/components/AccountPageNav';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { PageTitle } from '@/shared/components/PageTitle';
import { ORDERS_PATH, TICKETS_PATH } from '@/shared/constants/routes';
import type { AccountPageLink } from '@/shared/types/AccountLink';

const ACCOUNT_PAGE_LINKS: AccountPageLink[] = [
	{ to: TICKETS_PATH, label: 'My tickets' },
	{ to: ORDERS_PATH, label: 'My orders' },
];

const UserAccount = () => {
	const { data: me } = useMeQuery();
	const userQuery = useGetUserByIdQuery(me?.id ?? 0);

	if (userQuery.isPending) {
		return <PageLoading />;
	}

	if (userQuery.isError) {
		return <PageError message="We couldn't load your account. Please try again later." />;
	}

	return (
		<main className='container mx-auto max-w-3xl space-y-8 px-4 py-6'>
			<AccountPageNav links={ACCOUNT_PAGE_LINKS} />
			<PageTitle title='My account' description='Your contact details.' />
			<ProfileDetails user={userQuery.data} />
		</main>
	);
};

export default UserAccount;
