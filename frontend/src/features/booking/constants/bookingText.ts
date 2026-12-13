import { formatPrice } from '@/shared/utils/formatPrice';

// Booking texts used by more than one place (the components and their tests).

export const BOOK_TICKET_LABEL = 'Buy or Book a Ticket';
export const CONTINUE_TO_SUMMARY_LABEL = 'Continue to summary';

// The accessible name of a seat button: "Row D, seat 6", plus ", taken" for a sold or held seat.
export const seatButtonLabel = (row: string, seatNumber: number, isTaken: boolean) => {
	const takenSuffix = isTaken ? ', taken' : '';
	return `Row ${row}, seat ${seatNumber}${takenSuffix}`;
};

// "Pay 58,00 zł"; total in grosze.
export const payLabel = (total: number) => `Pay ${formatPrice(total)}`;

export const SEATS_TAKEN_MESSAGE = 'Some of your seats were just taken. Check the list above and choose other seats.';
export const PAYMENT_OFF_MESSAGE = "Online payment isn't available right now.";
export const SCREENING_STARTED_MESSAGE = 'This screening has already started, so tickets are no longer sold.';
export const SERVER_UNREACHABLE_MESSAGE = "We can't reach the server. Check your connection and try again.";
export const PAYMENT_FAILED_MESSAGE = "We couldn't start the payment. Please try again.";
