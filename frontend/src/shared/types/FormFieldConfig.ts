import type { HTMLInputAutoCompleteAttribute, HTMLInputTypeAttribute } from 'react';

// One input of a form, rendered as a FormField from an array of these.
export type FormFieldConfig<TValues> = {
	name: keyof TValues;
	id: string;
	label: string;
	type?: HTMLInputTypeAttribute;
	autoComplete?: HTMLInputAutoCompleteAttribute;
	// e.g. "en" for the language code.
	placeholder?: string;
};
