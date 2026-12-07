import type { z } from 'zod';
import type { registerFormSchema } from '@/features/auth/schemas/authSchema';

export type {
	LoginRequest as Login,
	RegisterRequest as Register,
	GoogleLoginRequest as GoogleLogin,
	AuthUserResponse as AuthUser,
} from '@/api/generated';

export { UserRole } from '@/api/generated';

export type RegisterFormValues = z.infer<typeof registerFormSchema>;
