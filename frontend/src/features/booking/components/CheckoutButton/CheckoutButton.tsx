import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useCreateCheckoutMutation } from '@/features/orders/api/mutations/useCreateCheckoutMutation';
import { getResponseStatus } from '@/shared/utils/httpErrors';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import {
	PAYMENT_FAILED_MESSAGE,
	PAYMENT_OFF_MESSAGE,
	SCREENING_STARTED_MESSAGE,
	SEATS_TAKEN_MESSAGE,
	SERVER_UNREACHABLE_MESSAGE,
	payLabel,
} from '@/features/booking/constants/bookingText';

const HTTP_BAD_REQUEST = 400;
const HTTP_CONFLICT = 409;
const HTTP_SERVICE_UNAVAILABLE = 503;

const getErrorMessage = (error: unknown) => {
	const responseStatus = getResponseStatus(error);
	const areSeatsTaken = responseStatus === HTTP_CONFLICT;
	const isPaymentOff = responseStatus === HTTP_SERVICE_UNAVAILABLE;
	// The order itself was refused; the seats are checked in the picker, so it's the screening's start time.
	const isRefused = responseStatus === HTTP_BAD_REQUEST;
	const isServerUnreachable = responseStatus === undefined;

	if (areSeatsTaken) return SEATS_TAKEN_MESSAGE;
	if (isPaymentOff) return PAYMENT_OFF_MESSAGE;
	if (isRefused) return SCREENING_STARTED_MESSAGE;
	if (isServerUnreachable) return SERVER_UNREACHABLE_MESSAGE;

	return PAYMENT_FAILED_MESSAGE;
};

// "Pay 58,00 zł": holds the seats for 15 minutes and sends the user to Stripe's payment page.
export const CheckoutButton = ({
	screeningId,
	seats,
	total,
	disabled,
}: {
	screeningId: MovieScreening['id'];
	seats: string[];
	// In grosze.
	total: number;
	// True while some of the seats are taken: they have to be changed first.
	disabled: boolean;
}) => {
	const queryClient = useQueryClient();
	const checkoutMutation = useCreateCheckoutMutation();

	// Stays true after success too: the page is about to be replaced by Stripe's.
	const isRedirecting = checkoutMutation.isPending || checkoutMutation.isSuccess;
	const hasFailed = checkoutMutation.isError;
	const isButtonDisabled = disabled || isRedirecting;

	const handleStartCheckoutClick = () => {
		checkoutMutation.mutate(
			{ movieScreeningId: screeningId, seats },
			{
				onSuccess: checkout => window.location.assign(checkout.checkoutUrl),
				onError: error => {
					const areSeatsTaken = getResponseStatus(error) === HTTP_CONFLICT;

					// Refresh the taken seats, so the summary marks the ones that are gone.
					if (areSeatsTaken) {
						void queryClient.invalidateQueries({ queryKey: ['movieScreeningSeats', screeningId] });
					}
				},
			},
		);
	};

	return (
		<>
			<Button
				size='lg'
				disabled={isButtonDisabled}
				onClick={handleStartCheckoutClick}
				aria-describedby='payment-note'>
				{isRedirecting && <Spinner aria-hidden='true' />}
				{isRedirecting ? 'Opening secure payment…' : payLabel(total)}
			</Button>

			{hasFailed && (
				<p role='alert' className='text-center text-sm text-destructive'>
					{getErrorMessage(checkoutMutation.error)}
				</p>
			)}

			<p id='payment-note' className='text-center text-xs text-muted-foreground'>
				Secure payment by Stripe. Your seats are held for 15 minutes while you pay.
			</p>
		</>
	);
};
