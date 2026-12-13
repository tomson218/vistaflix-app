export type {
	GetOrderResponse as Order,
	GetUserOrdersResponse as UserOrdersResponse,
	GetUserOrdersResponseOrderDto as UserOrder,
	CreateCheckoutRequest as CheckoutRequest,
	CreateCheckoutResponse as Checkout,
	OrderPaymentResponse as OrderPayment,
} from '@/api/generated';

export { OrderStatus } from '@/api/generated';

import type { BackendFeaturesOrdersGetUserOrdersGetUserOrdersEndpointData } from '@/api/generated';

export type UserOrdersQuery = BackendFeaturesOrdersGetUserOrdersGetUserOrdersEndpointData['query'];
