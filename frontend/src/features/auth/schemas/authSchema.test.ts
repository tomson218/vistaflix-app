import { describe, expect, it } from 'vitest';
import { loginSchema, registerFormSchema } from '@/features/auth/schemas/authSchema';

const validRegistration = {
	firstName: 'Jan',
	lastName: 'Kowalski',
	email: 'jan@example.com',
	password: 'Secret123!',
	confirmPassword: 'Secret123!',
	phoneNumber: '+48 600 100 200',
};

describe('registerFormSchema', () => {
	it('accepts a valid registration', () => {
		expect(registerFormSchema.safeParse(validRegistration).success).toBe(true);
	});

	it('reports different passwords on the confirmation field', () => {
		const result = registerFormSchema.safeParse({ ...validRegistration, confirmPassword: 'Other123!' });

		expect(result.error?.issues).toContainEqual(
			expect.objectContaining({ path: ['confirmPassword'], message: 'Passwords do not match.' }),
		);
	});

	it('rejects a password shorter than eight characters', () => {
		const shortPassword = { ...validRegistration, password: 'Short1!', confirmPassword: 'Short1!' };

		expect(registerFormSchema.safeParse(shortPassword).success).toBe(false);
	});
});

describe('loginSchema', () => {
	it('rejects an invalid e-mail', () => {
		expect(loginSchema.safeParse({ email: 'not-an-email', password: 'Secret123!' }).success).toBe(false);
	});
});
