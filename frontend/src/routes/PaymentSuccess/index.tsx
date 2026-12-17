import { useEffect } from 'react';
import { Link } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { CircleCheck, Clock, TimerOff } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { useConfirmPaymentQuery } from '@/features/orders/api/queries/useConfirmPaymentQuery';
import { PaymentResult } from '@/features/orders/components/PaymentResult/PaymentResult';
import {
	CONFIRMING_PAYMENT_TITLE,
	HOLD_RAN_OUT_TITLE,
	PAYMENT_CHECK_FAILED_TITLE,
	PAYMENT_RECEIVED_TITLE,
	VIEW_YOUR_TICKETS_LABEL,
} from '@/features/orders/constants/orderText';
import { usePaymentOrderId } from '@/features/orders/hooks/usePaymentOrderId';
import { OrderStatus } from '@/features/orders/types/Order';
import NotFound from '@/routes/NotFound';
import { BackToProgrammeLink } from '@/shared/components/BackToProgrammeLink';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { TICKETS_PATH, orderTicketsPath } from '@/shared/constants/routes';

// Where Stripe sends the user after paying: confirms the payment and links to the new tickets.
const PaymentSuccess = () => {
	const orderId = usePaymentOrderId();
	const paymentQuery = useConfirmPaymentQuery(orderId ?? 0);
	const queryClient = useQueryClient();

	const status = paymentQuery.data?.status;
	const isPaid = status === OrderStatus.PAID;
	const isExpired = status === OrderStatus.EXPIRED;

	// The new tickets and order, and the now-sold seats, aren't in the cached lists yet.
	useEffect(() => {
		if (!isPaid) return;

		void queryClient.invalidateQueries({ queryKey: ['userTickets'] });
		void queryClient.invalidateQueries({ queryKey: ['userOrders'] });
		void queryClient.invalidateQueries({ queryKey: ['movieScreeningSeats'] });
	}, [isPaid, queryClient]);

	const hasOrderId = orderId !== null;

	if (!hasOrderId) {
		return <NotFound />;
	}

	if (paymentQuery.isPending) {
		return <PageLoading />;
	}

	if (paymentQuery.isError) {
		return (
			<PageError
				title={PAYMENT_CHECK_FAILED_TITLE}
				message='If you paid, your tickets will appear in My tickets shortly.'
			/>
		);
	}

	const seatList = paymentQuery.data.seats.join(', ');

	if (isPaid) {
		return (
			<PaymentResult
				icon={CircleCheck}
				tone='success'
				title={PAYMENT_RECEIVED_TITLE}
				actions={
					<>
						<Link to={orderTicketsPath(orderId)} className={buttonVariants()}>
							{VIEW_YOUR_TICKETS_LABEL}
						</Link>
						<BackToProgrammeLink variant='outline' />
					</>
				}>
				<p>
					Order #{orderId} · seats {seatList}.
				</p>
				<p>Enjoy the show!</p>
			</PaymentResult>
		);
	}

	if (isExpired) {
		return (
			<PaymentResult
				icon={TimerOff}
				tone='destructive'
				title={HOLD_RAN_OUT_TITLE}
				actions={<BackToProgrammeLink />}>
				<p>The payment didn&apos;t finish within 15 minutes, so the seats were released.</p>
				<p>You weren&apos;t charged.</p>
			</PaymentResult>
		);
	}

	// Still pending: the query keeps polling for about half a minute.
	return (
		<PaymentResult
			icon={Clock}
			title={CONFIRMING_PAYMENT_TITLE}
			actions={
				<Link to={TICKETS_PATH} className={buttonVariants({ variant: 'outline' })}>
					Go to My tickets
				</Link>
			}>
			<p>Stripe hasn&apos;t confirmed your payment yet. This page updates by itself.</p>
			<p>Once it&apos;s confirmed, your tickets also appear in My tickets.</p>
		</PaymentResult>
	);
};

export default PaymentSuccess;
