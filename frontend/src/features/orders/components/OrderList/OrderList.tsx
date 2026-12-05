import type { UserOrdersResponse } from '@/features/orders/types/Order';
import { OrderCard } from '@/features/orders/components/OrderCard/OrderCard';
import { Pagination } from '@/shared/components/Pagination/Pagination';

type OrderListProps = {
	orders: UserOrdersResponse;
	// True while the next page loads.
	isUpdating: boolean;
	onPageChange: (page: number) => void;
};

// One page of the user's orders with the page links under it.
export const OrderList = ({ orders, isUpdating, onPageChange }: OrderListProps) => (
	<>
		<ul aria-label='Orders' aria-busy={isUpdating} className='grid gap-3'>
			{orders.items.map(order => (
				<li key={order.id}>
					<OrderCard order={order} />
				</li>
			))}
		</ul>
		<Pagination pageInfo={orders.pageInfo} onPageChange={onPageChange} label='Orders pages' />
	</>
);
