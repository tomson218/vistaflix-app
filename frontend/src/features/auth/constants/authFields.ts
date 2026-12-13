import type { Login, RegisterFormValues } from '@/features/auth/types/Auth';
import type { FormFieldConfig } from '@/shared/types/FormFieldConfig';

export const LOGIN_FIELDS: FormFieldConfig<Login>[] = [
	{ name: 'email', id: 'login-email', label: 'E-mail', type: 'email', autoComplete: 'email' },
	{ name: 'password', id: 'login-password', label: 'Password', type: 'password', autoComplete: 'current-password' },
];

// Shown side by side under a "Full name" legend.
export const REGISTER_NAME_FIELDS: FormFieldConfig<RegisterFormValues>[] = [
	{ name: 'firstName', id: 'register-first-name', label: 'First name', autoComplete: 'given-name' },
	{ name: 'lastName', id: 'register-last-name', label: 'Last name', autoComplete: 'family-name' },
];

export const REGISTER_ACCOUNT_FIELDS: FormFieldConfig<RegisterFormValues>[] = [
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
