export type {
	GetOrderResponse as Order,
	GetAllOrdersResponse as OrdersResponse,
	GetUserOrdersResponse as UserOrdersResponse,
	GetUserOrdersResponseOrderDto as UserOrder,
	CreateCheckoutRequest as CheckoutRequest,
	CreateCheckoutResponse as Checkout,
	OrderPaymentResponse as OrderPayment,
} from '@/api/generated';

export { OrderStatus } from '@/api/generated';

import type {
	BackendFeaturesOrdersGetAllOrdersGetAllOrdersEndpointData,
	BackendFeaturesOrdersGetUserOrdersGetUserOrdersEndpointData,
} from '@/api/generated';

export type OrdersQuery = BackendFeaturesOrdersGetAllOrdersGetAllOrdersEndpointData['query'];
export type UserOrdersQuery = BackendFeaturesOrdersGetUserOrdersGetUserOrdersEndpointData['query'];
