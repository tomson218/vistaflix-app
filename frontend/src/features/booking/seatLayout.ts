// One standard layout for every hall until halls get their own layout in the backend.
export const SEAT_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;

export const SEATS_PER_ROW = 12;
// A walkway is drawn after this seat number.
export const AISLE_AFTER_SEAT = 6;
export const MAX_SEATS_PER_ORDER = 10;

export const seatLabel = (row: string, seatNumber: number) => `${row}${seatNumber}`;

const SEAT_LABEL_PATTERN = /^([A-Z])(\d{1,2})$/;

const parseSeatLabel = (label: string) => {
	const match = SEAT_LABEL_PATTERN.exec(label);
	return match ? { row: match[1], seatNumber: Number(match[2]) } : null;
};

const FIRST_SEAT_NUMBER = 1;

const isKnownRow = (row: string) => (SEAT_ROWS as readonly string[]).includes(row);

const isSeatNumberInRow = (seatNumber: number) => {
	const isAtLeastFirstSeat = seatNumber >= FIRST_SEAT_NUMBER;
	const isAtMostLastSeat = seatNumber <= SEATS_PER_ROW;

	return isAtLeastFirstSeat && isAtMostLastSeat;
};

export const isValidSeat = (label: string) => {
	const seat = parseSeatLabel(label);
	const isParsed = seat !== null;

	if (!isParsed) return false;

	const hasKnownRow = isKnownRow(seat.row);
	const hasSeatNumberInRow = isSeatNumberInRow(seat.seatNumber);

	return hasKnownRow && hasSeatNumberInRow;
};

// Orders seats by row, then by number: A2, A10, B1 (not A10, A2, B1).
export const sortSeats = (labels: Iterable<string>) =>
	Array.from(labels).toSorted((a, b) => {
		const seatA = parseSeatLabel(a);
		const seatB = parseSeatLabel(b);
		const isSeatAParsed = seatA !== null;
		const isSeatBParsed = seatB !== null;

		if (!isSeatAParsed || !isSeatBParsed) return a.localeCompare(b);

		const rowOrder = seatA.row.localeCompare(seatB.row);
		const seatNumberOrder = seatA.seatNumber - seatB.seatNumber;
		const isSameRow = rowOrder === 0;

		return isSameRow ? seatNumberOrder : rowOrder;
	});

// The selected seats travel between pages in the URL (?seats=A5,A6), so a refresh keeps the selection.
export const SEATS_SEARCH_PARAM = 'seats';

const SEATS_SEPARATOR = ',';

// " d7" -> "D7", so hand-typed URLs still match the seat labels.
const normalizeSeatLabel = (label: string) => label.trim().toUpperCase();

// Turns ?seats=d7,A2,A2,X9 into ['A2', 'D7']: normalized, valid, without duplicates, sorted and capped.
export const parseSeatsParam = (value: string | null) => {
	const seatsText = value ?? '';
	const labels = seatsText.split(SEATS_SEPARATOR).map(normalizeSeatLabel);
	const validSeats = labels.filter(isValidSeat);
	const uniqueSeats = new Set(validSeats);

	return sortSeats(uniqueSeats).slice(0, MAX_SEATS_PER_ORDER);
};

export const toSeatsParam = (seats: Iterable<string>) => sortSeats(seats).join(SEATS_SEPARATOR);
