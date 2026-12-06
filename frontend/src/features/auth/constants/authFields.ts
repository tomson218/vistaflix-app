import type { AuthField, Login, RegisterFormValues } from '@/features/auth/types/Auth';

export const LOGIN_FIELDS: AuthField<Login>[] = [
	{ name: 'email', id: 'login-email', label: 'E-mail', type: 'email', autoComplete: 'email' },
	{ name: 'password', id: 'login-password', label: 'Password', type: 'password', autoComplete: 'current-password' },
];

// Shown side by side under a "Full name" legend.
export const REGISTER_NAME_FIELDS: AuthField<RegisterFormValues>[] = [
	{ name: 'firstName', id: 'register-first-name', label: 'First name', autoComplete: 'given-name' },
	{ name: 'lastName', id: 'register-last-name', label: 'Last name', autoComplete: 'family-name' },
];

export const REGISTER_ACCOUNT_FIELDS: AuthField<RegisterFormValues>[] = [
	{ name: 'email', id: 'register-email', label: 'E-mail', type: 'email', autoComplete: 'email' },
	{ name: 'phoneNumber', id: 'register-phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' },
	{ name: 'password', id: 'register-password', label: 'Password', type: 'password', autoComplete: 'new-password' },
	{
		name: 'confirmPassword',
		id: 'register-confirm-password',
		label: 'Confirm password',
		type: 'password',
		autoComplete: 'new-password',
	},
];
