import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { useMeQuery } from '@/features/auth/api/queries/useMeQuery';
import { useGetUserOrdersQuery } from '@/features/orders/api/queries/useGetUserOrdersQuery';
import { OrderCard } from '@/features/orders/components/OrderCard/OrderCard';
import { EmptyState } from '@/shared/components/EmptyState';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { Pagination } from '@/shared/components/Pagination';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination';
import { usePageParam } from '@/shared/hooks/usePageParam';

const UserOrders = () => {
	const { data: me } = useMeQuery();
	const [page, setPage] = usePageParam();
	const ordersQuery = useGetUserOrdersQuery(me?.id ?? 0, { page, pageSize: DEFAULT_PAGE_SIZE });

	if (ordersQuery.isPending) {
		return <PageLoading />;
	}

	if (ordersQuery.isError) {
		return <PageError message="We couldn't load your orders. Please try again later." />;
	}

	const { items: orders, pageInfo } = ordersQuery.data;
	const hasNoOrders = pageInfo.totalCount === 0;

	return (
		<main className='container mx-auto max-w-3xl space-y-8 px-4 py-6'>
			<nav className='flex flex-wrap gap-2'>
				<Link to='/home' className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
					<ArrowLeft aria-hidden='true' /> Programme
				</Link>
				<Link to='/tickets' className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
					My tickets
				</Link>
			</nav>

			<hgroup>
				<h1 className='text-3xl font-bold tracking-tight'>My orders</h1>
				<p className='text-sm text-muted-foreground'>Your orders, newest first.</p>
			</hgroup>

			{hasNoOrders ? (
				<EmptyState
					icon={ShoppingBag}
					title='No orders yet'
					description='When you buy tickets, your orders will appear here.'
					action={
						<Link to='/home' className={buttonVariants()}>
							Browse screenings
						</Link>
					}
				/>
			) : (
				<>
					<ul aria-label='Orders' aria-busy={ordersQuery.isPlaceholderData} className='grid gap-3'>
						{orders.map(order => (
							<li key={order.id}>
								<OrderCard order={order} />
							</li>
						))}
					</ul>
					<Pagination pageInfo={pageInfo} onPageChange={setPage} label='Orders pages' />
				</>
			)}
		</main>
	);
};

export default UserOrders;
