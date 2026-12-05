export type {
	GetTicketResponse as Ticket,
	GetAllTicketsResponse as TicketsResponse,
	GetUserTicketsResponse as UserTicketsResponse,
	GetUserTicketsResponseTicketDto as UserTicket,
} from '@/api/generated';

export { TicketPeriod } from '@/api/generated';
import type {
	BackendFeaturesTicketsGetAllTicketsGetAllTicketsEndpointData,
	BackendFeaturesTicketsGetUserTicketsGetUserTicketsEndpointData,
} from '@/api/generated';

export type TicketsQuery = BackendFeaturesTicketsGetAllTicketsGetAllTicketsEndpointData['query'];
// Page parameters plus optional "period" (Upcoming / Past) and "orderId" filters.
export type UserTicketsQuery = BackendFeaturesTicketsGetUserTicketsGetUserTicketsEndpointData['query'];
