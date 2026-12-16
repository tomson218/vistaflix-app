import { useEffect } from 'react';
import { Link, Navigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { CircleX } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { SEATS_SEARCH_PARAM, toSeatsParam } from '@/features/booking/seatLayout';
import { useCancelPaymentQuery } from '@/features/orders/api/queries/useCancelPaymentQuery';
import { PaymentResult } from '@/features/orders/components/PaymentResult/PaymentResult';
import { PAYMENT_CANCELLED_TITLE, TRY_AGAIN_LABEL } from '@/features/orders/constants/orderText';
import { usePaymentOrderId } from '@/features/orders/hooks/usePaymentOrderId';
import { OrderStatus } from '@/features/orders/types/Order';
import NotFound from '@/routes/NotFound';
import { BackToProgrammeLink } from '@/shared/components/BackToProgrammeLink';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { PAYMENT_ORDER_SEARCH_PARAM, PAYMENT_SUCCESS_PATH, orderSummaryPath } from '@/shared/constants/routes';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

const orderSummaryUrl = (screeningId: MovieScreening['id'], seats: string[]) => {
	const params = new URLSearchParams({ [SEATS_SEARCH_PARAM]: toSeatsParam(seats) });
	return `${orderSummaryPath(screeningId)}?${params.toString()}`;
};

// Where Stripe sends the user who leaves the payment page: releases the held seats and offers to try again.
const PaymentCancelled = () => {
	const orderId = usePaymentOrderId();
	const cancelQuery = useCancelPaymentQuery(orderId ?? 0);
	const queryClient = useQueryClient();

	const hasReleasedSeats = cancelQuery.data?.status === OrderStatus.EXPIRED;

	// The released seats are free again in the seat picker.
	useEffect(() => {
		if (!hasReleasedSeats) return;

		void queryClient.invalidateQueries({ queryKey: ['movieScreeningSeats'] });
	}, [hasReleasedSeats, queryClient]);

	const hasOrderId = orderId !== null;

	if (!hasOrderId) {
		return <NotFound />;
	}

	if (cancelQuery.isPending) {
		return <PageLoading />;
	}

	if (cancelQuery.isError) {
		return (
			<PageError
				title={PAYMENT_CANCELLED_TITLE}
				message="You weren't charged. Your seats will be released automatically within 15 minutes."
			/>
		);
	}

	const { status, movieScreeningId, seats } = cancelQuery.data;
	// The payment went through just before the user left Stripe's page.
	const wasPaidAnyway = status === OrderStatus.PAID;

	if (wasPaidAnyway) {
		return <Navigate to={`${PAYMENT_SUCCESS_PATH}?${PAYMENT_ORDER_SEARCH_PARAM}=${orderId}`} replace />;
	}

	const hasScreening = movieScreeningId !== null && movieScreeningId !== undefined;
	const hasSeatsToRetry = hasScreening && seats.length > 0;

	return (
		<PaymentResult
			icon={CircleX}
			title={PAYMENT_CANCELLED_TITLE}
			actions={
				<>
					{hasSeatsToRetry && (
						<Link to={orderSummaryUrl(movieScreeningId, seats)} className={buttonVariants()}>
							{TRY_AGAIN_LABEL}
						</Link>
					)}
					<BackToProgrammeLink variant='outline' />
				</>
			}>
			<p>You weren&apos;t charged.</p>
			{hasSeatsToRetry && <p>Seats {seats.join(', ')} are no longer held for you.</p>}
		</PaymentResult>
	);
};

export default PaymentCancelled;
