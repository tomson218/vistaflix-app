import { z } from 'zod';

// Friendlier texts for the length rules of the generated schemas
// (Zod's defaults read like "Too small: expected string to have >=8 characters").
// Other issues return undefined and keep Zod's default message.
const getLengthMessage = (issue: z.core.$ZodRawIssue) => {
	const isStringRule = issue.origin === 'string';

	if (!isStringRule) return undefined;

	const isTooShort = issue.code === 'too_small';
	const isTooLong = issue.code === 'too_big';

	if (isTooShort) {
		const isRequiredRule = Number(issue.minimum) === 1;
		return isRequiredRule ? 'This field is required.' : `Must be at least ${issue.minimum} characters.`;
	}
	if (isTooLong) return `Must be at most ${issue.maximum} characters.`;

	return undefined;
};

// Call once at start-up, before any form validates.
export const configureZodErrorMessages = () => z.config({ customError: getLengthMessage });
