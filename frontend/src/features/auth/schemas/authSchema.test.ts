import { describe, expect, it } from 'vitest';
import { loginSchema, PASSWORDS_DO_NOT_MATCH_MESSAGE, registerFormSchema } from '@/features/auth/schemas/authSchema';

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
		const result = registerFormSchema.safeParse(validRegistration);

		expect(result.success).toBe(true);
	});

	it('reports different passwords on the confirmation field', () => {
		const result = registerFormSchema.safeParse({ ...validRegistration, confirmPassword: 'Other123!' });

		const expected = expect.objectContaining({
			path: ['confirmPassword'],
			message: PASSWORDS_DO_NOT_MATCH_MESSAGE,
		});
		expect(result.error?.issues).toContainEqual(expected);
	});

	it('rejects a password shorter than eight characters', () => {
		const shortPassword = { ...validRegistration, password: 'Short1!', confirmPassword: 'Short1!' };

		const result = registerFormSchema.safeParse(shortPassword);

		expect(result.success).toBe(false);
	});
});

describe('loginSchema', () => {
	it('rejects an invalid e-mail', () => {
		const result = loginSchema.safeParse({ email: 'not-an-email', password: 'Secret123!' });

		expect(result.success).toBe(false);
	});
});
