import { isAxiosError } from 'axios';

export const HTTP_UNAUTHORIZED = 401;

// The HTTP status of a failed request, or undefined when the error didn't come from a response.
export const getResponseStatus = (error: unknown) => (isAxiosError(error) ? error.response?.status : undefined);
