import type { Order } from '@/features/orders/types/Order';

// Ticket texts used by more than one place (the components and their tests).

export const MY_TICKETS_TITLE = 'My tickets';
export const ALL_TICKETS_DESCRIPTION = 'All the tickets you have bought.';
export const SHOW_ALL_TICKETS_LABEL = 'Show all tickets';
export const NO_TICKETS_TITLE = 'No tickets yet';
export const NO_ORDER_TICKETS_DESCRIPTION = 'This order has no tickets.';
export const TICKETS_LOAD_ERROR_MESSAGE = "We couldn't load your tickets. Please try again later.";

export const orderTicketsDescription = (orderId: Order['id']) => `Tickets from order #${orderId}`;
