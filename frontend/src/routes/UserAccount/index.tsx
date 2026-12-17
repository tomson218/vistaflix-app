import { useMeQuery } from '@/features/auth/api/queries/useMeQuery';
import { useGetUserByIdQuery } from '@/features/users/api/queries/useGetUserByIdQuery';
import { ProfileDetails } from '@/features/users/components/ProfileDetails/ProfileDetails';
import { ACCOUNT_LOAD_ERROR_MESSAGE, MY_ACCOUNT_TITLE } from '@/features/users/constants/userText';
import { AccountPageNav } from '@/shared/components/AccountPageNav';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { PageTitle } from '@/shared/components/PageTitle';

const UserAccount = () => {
	const { data: me } = useMeQuery();
	const userQuery = useGetUserByIdQuery(me?.id ?? 0);

	if (userQuery.isPending) {
		return <PageLoading />;
	}

	if (userQuery.isError) {
		return <PageError message={ACCOUNT_LOAD_ERROR_MESSAGE} />;
	}

	return (
		<main className='container mx-auto max-w-3xl space-y-8 px-4 py-6'>
			<AccountPageNav />
			<PageTitle title={MY_ACCOUNT_TITLE} description='Your contact details.' />
			<ProfileDetails user={userQuery.data} />
		</main>
	);
};

export default UserAccount;
