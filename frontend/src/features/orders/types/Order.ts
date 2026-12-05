export type {
	GetOrderResponse as Order,
	GetAllOrdersResponse as OrdersResponse,
	GetUserOrdersResponse as UserOrdersResponse,
	GetUserOrdersResponseOrderDto as UserOrder,
} from '@/api/generated';

import type {
	BackendFeaturesOrdersGetAllOrdersGetAllOrdersEndpointData,
	BackendFeaturesOrdersGetUserOrdersGetUserOrdersEndpointData,
} from '@/api/generated';

export type OrdersQuery = BackendFeaturesOrdersGetAllOrdersGetAllOrdersEndpointData['query'];
export type UserOrdersQuery = BackendFeaturesOrdersGetUserOrdersGetUserOrdersEndpointData['query'];
