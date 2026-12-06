import { z } from 'zod';
import { zLoginRequest, zRegisterRequest } from '@/api/generated/zod.gen';

// Validation schemas for the auth forms, generated from the backend's OpenAPI spec.
export const loginSchema = zLoginRequest;

export const registerSchema = zRegisterRequest;

export const PASSWORDS_DO_NOT_MATCH_MESSAGE = 'Passwords do not match.';

// Form-only extension: the backend doesn't receive confirmPassword, it only guards against typos.
export const registerFormSchema = zRegisterRequest
	.extend({ confirmPassword: z.string() })
	.refine(values => values.password === values.confirmPassword, {
		message: PASSWORDS_DO_NOT_MATCH_MESSAGE,
		path: ['confirmPassword'],
	});
