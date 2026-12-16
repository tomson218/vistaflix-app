import { ShoppingBag } from 'lucide-react';
import { useMeQuery } from '@/features/auth/api/queries/useMeQuery';
import { useGetUserOrdersQuery } from '@/features/orders/api/queries/useGetUserOrdersQuery';
import { OrderList } from '@/features/orders/components/OrderList/OrderList';
import { MY_ORDERS_TITLE, NO_ORDERS_TITLE, ORDERS_LOAD_ERROR_MESSAGE } from '@/features/orders/constants/orderText';
import { AccountPageNav } from '@/shared/components/AccountPageNav';
import { BrowseScreeningsLink } from '@/shared/components/BrowseScreeningsLink';
import { EmptyState } from '@/shared/components/EmptyState';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { PageTitle } from '@/shared/components/PageTitle';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination';
import { usePageParam } from '@/shared/hooks/usePageParam';
import { ACCOUNT_PATH, TICKETS_PATH } from '@/shared/constants/routes';
import type { AccountPageLink } from '@/shared/types/AccountLink';

const ACCOUNT_PAGE_LINKS: AccountPageLink[] = [
	{ to: TICKETS_PATH, label: 'My tickets' },
	{ to: ACCOUNT_PATH, label: 'My account' },
];

const UserOrders = () => {
	const { data: me } = useMeQuery();
	const [page, setPage] = usePageParam();
	const ordersQuery = useGetUserOrdersQuery(me?.id ?? 0, { page, pageSize: DEFAULT_PAGE_SIZE });

	if (ordersQuery.isPending) {
		return <PageLoading />;
	}

	if (ordersQuery.isError) {
		return <PageError message={ORDERS_LOAD_ERROR_MESSAGE} />;
	}

	const hasOrders = ordersQuery.data.pageInfo.totalCount > 0;

	return (
		<main className='container mx-auto max-w-3xl space-y-8 px-4 py-6'>
			<AccountPageNav links={ACCOUNT_PAGE_LINKS} />
			<PageTitle title={MY_ORDERS_TITLE} description='Your orders, newest first.' />

			{hasOrders ? (
				<OrderList
					orders={ordersQuery.data}
					isUpdating={ordersQuery.isPlaceholderData}
					onPageChange={setPage}
				/>
			) : (
				<EmptyState
					icon={ShoppingBag}
					title={NO_ORDERS_TITLE}
					description='When you buy tickets, your orders will appear here.'
					action={<BrowseScreeningsLink />}
				/>
			)}
		</main>
	);
};

export default UserOrders;
