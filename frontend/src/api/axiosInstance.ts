import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

type RetriableRequestConfig = InternalAxiosRequestConfig & {
	_sessionRetried?: boolean;
	_csrfRetried?: boolean;
};

const CSRF_URL = '/api/v1/auth/csrf';
const REFRESH_URL = '/api/v1/auth/refresh';
const URLS_WITHOUT_SESSION_RETRY = ['/api/v1/auth/login', '/api/v1/auth/register', '/api/v1/auth/logout', REFRESH_URL];
const SAFE_METHODS = ['get', 'head', 'options'];

export const axiosInstance: AxiosInstance = axios.create({
	baseURL: import.meta.env.VITE_API_BASE_URL,
	timeout: 5000,
	withCredentials: true,
});

let csrfTokenRequest: Promise<string> | null = null;
let refreshRequest: Promise<void> | null = null;

const getCsrfToken = (): Promise<string> => {
	csrfTokenRequest ??= axiosInstance
		.get<{ token: string }>(CSRF_URL)
		.then(response => response.data.token)
		.catch((error: unknown) => {
			csrfTokenRequest = null;
			throw error;
		});

	return csrfTokenRequest;
};

const refreshSession = (): Promise<void> => {
	refreshRequest ??= axiosInstance
		.post(REFRESH_URL)
		.then(() => undefined)
		.finally(() => {
			refreshRequest = null;
		});

	return refreshRequest;
};

axiosInstance.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
	if (!SAFE_METHODS.includes(config.method?.toLowerCase() ?? 'get')) {
		config.headers.set('X-CSRF-Token', await getCsrfToken());
	}

	return config;
});

type ApiError = AxiosError<{ code?: string }>;

// The API refused a stale CSRF token (403 "invalid_csrf_token"), and this request hasn't been retried with a new one yet.
const isRetriableCsrfRejection = (error: ApiError, request: RetriableRequestConfig) => {
	const isForbidden = error.response?.status === 403;
	const isCsrfRejection = error.response?.data?.code === 'invalid_csrf_token';

	return isForbidden && isCsrfRejection && !request._csrfRetried;
};

// The access token expired (401) on a request that a refreshed session can repeat, and it hasn't been repeated yet.
// Logging in, registering, logging out and the refresh itself are not repeated: a 401 there is the real answer.
const isRetriableExpiredSession = (error: ApiError, request: RetriableRequestConfig) => {
	const isUnauthorized = error.response?.status === 401;
	const canRetryUrl = !URLS_WITHOUT_SESSION_RETRY.includes(request.url ?? '');

	return isUnauthorized && canRetryUrl && !request._sessionRetried;
};

const retryWithNewCsrfToken = (request: RetriableRequestConfig) => {
	request._csrfRetried = true;
	csrfTokenRequest = null;
	return axiosInstance(request);
};

const retryAfterSessionRefresh = async (request: RetriableRequestConfig) => {
	request._sessionRetried = true;
	await refreshSession();
	return axiosInstance(request);
};

axiosInstance.interceptors.response.use(
	response => response,
	async (error: ApiError) => {
		const request = error.config as RetriableRequestConfig | undefined;

		if (!request) {
			throw error;
		}

		if (isRetriableCsrfRejection(error, request)) {
			return retryWithNewCsrfToken(request);
		}

		if (isRetriableExpiredSession(error, request)) {
			return retryAfterSessionRefresh(request);
		}

		throw error;
	},
);
