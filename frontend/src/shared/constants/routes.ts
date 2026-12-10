// The app's URLs, so a path is spelled in one place (the route patterns live in App.tsx).

import type { GetMovieScreeningResponse, GetOrderResponse } from '@/api/generated';
import { formatIsoDate } from '@/shared/utils/formatDate';

type ScreeningId = GetMovieScreeningResponse['id'];
type OrderId = GetOrderResponse['id'];

export const LOGIN_PATH = '/';
export const REGISTER_PATH = '/register';
export const HOME_PATH = '/home';
export const TICKETS_PATH = '/tickets';
export const ORDERS_PATH = '/orders';
export const ACCOUNT_PATH = '/account';
export const ADMIN_MOVIES_PATH = '/admin/movies';
export const ADMIN_SCREENINGS_PATH = '/admin/screenings';

// The programme on one day: "/home?date=2026-12-08".
export const SCREENING_DAY_SEARCH_PARAM = 'date';

export const programmeDayPath = (day: Date) => `${HOME_PATH}?${SCREENING_DAY_SEARCH_PARAM}=${formatIsoDate(day)}`;

export const screeningDetailsPath = (screeningId: ScreeningId) => `/movie-screening-details/${screeningId}`;

export const seatPickerPath = (screeningId: ScreeningId) => `/seat-picker/${screeningId}`;

export const orderSummaryPath = (screeningId: ScreeningId) => `/order-summary/${screeningId}`;

// "/tickets?order=12" shows only the tickets from that order.
export const ORDER_TICKETS_SEARCH_PARAM = 'order';

export const orderTicketsPath = (orderId: OrderId) => `${TICKETS_PATH}?${ORDER_TICKETS_SEARCH_PARAM}=${orderId}`;

// Stripe sends the user back to these pages with "?order=12" (see the backend's OrderPaymentService).
export const PAYMENT_ORDER_SEARCH_PARAM = 'order';

export const PAYMENT_SUCCESS_PATH = '/payment/success';
export const PAYMENT_CANCELLED_PATH = '/payment/cancelled';
