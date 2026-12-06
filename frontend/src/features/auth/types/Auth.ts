import type { HTMLInputAutoCompleteAttribute, HTMLInputTypeAttribute } from 'react';
import type { z } from 'zod';
import type { registerFormSchema } from '@/features/auth/schemas/authSchema';

export type {
	LoginRequest as Login,
	RegisterRequest as Register,
	GoogleLoginRequest as GoogleLogin,
	AuthUserResponse as AuthUser,
} from '@/api/generated';

export type RegisterFormValues = z.infer<typeof registerFormSchema>;

// One input of an auth form, rendered as a FormField.
export type AuthField<TValues> = {
	name: keyof TValues;
	id: string;
	label: string;
	type?: HTMLInputTypeAttribute;
	autoComplete: HTMLInputAutoCompleteAttribute;
};
