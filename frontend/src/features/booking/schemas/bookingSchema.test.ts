import { describe, expect, it } from 'vitest';
import { screeningIdParamSchema } from '@/features/booking/schemas/bookingSchema';

describe('screeningIdParamSchema', () => {
	it('reads a screening id from the route', () => {
		const result = screeningIdParamSchema.parse('42');

		const expected = 42;
		expect(result).toBe(expected);
	});

	it.each(['0', '-1', '1.5', 'abc'])('rejects %s', value => {
		const result = screeningIdParamSchema.safeParse(value);

		expect(result.success).toBe(false);
	});
});
