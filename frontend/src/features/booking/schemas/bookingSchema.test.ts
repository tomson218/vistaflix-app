import { describe, expect, it } from 'vitest';
import { screeningIdParamSchema } from '@/features/booking/schemas/bookingSchema';

describe('screeningIdParamSchema', () => {
	it('reads a screening id from the route', () => {
		expect(screeningIdParamSchema.parse('42')).toBe(42);
	});

	it.each(['0', '-1', '1.5', 'abc'])('rejects %s', value => {
		expect(screeningIdParamSchema.safeParse(value).success).toBe(false);
	});
});
