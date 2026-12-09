export type {
	GetUserTicketsResponse as UserTicketsResponse,
	GetUserTicketsResponseTicketDto as UserTicket,
} from '@/api/generated';

export { TicketPeriod } from '@/api/generated';

import type { BackendFeaturesTicketsGetUserTicketsGetUserTicketsEndpointData } from '@/api/generated';

// Page parameters plus optional "period" (Upcoming / Past) and "orderId" filters.
export type UserTicketsQuery = BackendFeaturesTicketsGetUserTicketsGetUserTicketsEndpointData['query'];
