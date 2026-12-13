// Date/time formatting helpers built on Intl.DateTimeFormat.

const format = (date: Date, locale: string, options: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat(locale, options).format(date);

// e.g. "Saturday, December 5, 2026"
export const formatFullDate = (date: Date, locale = 'en') =>
	format(date, locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// e.g. "December 5, 2026"
export const formatDate = (date: Date, locale = 'en') =>
	format(date, locale, { day: 'numeric', month: 'long', year: 'numeric' });

// e.g. "Dec 5"
export const formatShortDayMonth = (date: Date, locale = 'en') =>
	format(date, locale, { day: 'numeric', month: 'short' });

// e.g. "Sat"
export const formatShortWeekday = (date: Date, locale = 'en') => format(date, locale, { weekday: 'short' });

// e.g. "07:30 PM"
export const formatTime = (date: Date, locale = 'en') => format(date, locale, { hour: '2-digit', minute: '2-digit' });

// e.g. "2026-12-05" in the user's own time zone (toISOString() would give the UTC date,
// which is the previous day for the first hours after midnight in Poland).
export const formatIsoDate = (date: Date) => {
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');

	return `${date.getFullYear()}-${month}-${day}`;
};
