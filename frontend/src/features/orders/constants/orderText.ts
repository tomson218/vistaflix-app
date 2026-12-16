import type { Order } from '@/features/orders/types/Order';

// Order and payment texts used by more than one place (the components and their tests).

export const MY_ORDERS_TITLE = 'My orders';
export const NO_ORDERS_TITLE = 'No orders yet';
export const ORDERS_LOAD_ERROR_MESSAGE = "We couldn't load your orders. Please try again later.";

export const orderHeading = (orderId: Order['id']) => `Order #${orderId}`;
export const viewOrderTicketsLabel = (orderId: Order['id']) => `View tickets from order ${orderId}`;

// The tickets PDF; the file name matches the one the backend gives it (TicketPdf.FileName).
export const DOWNLOAD_TICKETS_PDF_TEXT = 'PDF';
export const downloadTicketsPdfLabel = (orderId: Order['id']) => `Download tickets from order ${orderId} as PDF`;
export const ticketsPdfFileName = (orderId: Order['id']) => `vistaflix-order-${orderId}-tickets.pdf`;
export const TICKETS_PDF_ERROR_MESSAGE = "We couldn't download the PDF. Please try again.";

// The pages Stripe sends the user back to.
export const PAYMENT_RECEIVED_TITLE = 'Payment received';
export const VIEW_YOUR_TICKETS_LABEL = 'View your tickets';
export const HOLD_RAN_OUT_TITLE = 'Your seat hold ran out';
export const CONFIRMING_PAYMENT_TITLE = 'Confirming your payment';
export const PAYMENT_CHECK_FAILED_TITLE = "We couldn't check your payment";
export const PAYMENT_CANCELLED_TITLE = 'Payment cancelled';
export const TRY_AGAIN_LABEL = 'Try again';
