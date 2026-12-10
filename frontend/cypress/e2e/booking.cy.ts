import {
	BOOK_TICKET_LABEL,
	CONTINUE_TO_SUMMARY_LABEL,
	payLabel,
	seatButtonLabel,
} from '@/features/booking/constants/bookingText';
import { orderSummaryPath, programmeDayPath, screeningDetailsPath, seatPickerPath } from '@/shared/constants/routes';
import {
	type TestScreening,
	createScreeningByApi,
	deleteMovieByApi,
	logInAs,
	newCustomer,
	registerByApi,
} from '../support/api';

const seatButton = (row: string, seatNumber: number) =>
	cy.get(`[aria-label="${seatButtonLabel(row, seatNumber, false)}"]`);

// Intl puts a no-break space before "zł", while cy.contains compares the page's text with plain spaces.
const withPlainSpaces = (text: string) => text.replace(/\s/g, ' ');

describe('booking', () => {
	const customer = newCustomer();
	let testData: TestScreening | undefined;

	before(() => {
		createScreeningByApi().then(created => {
			testData = created;
		});
		registerByApi(customer);
	});

	beforeEach(() => logInAs(customer));

	// The booking hasn't been paid, so the film and its screening can be deleted again.
	after(() => deleteMovieByApi(testData?.movieId));

	it('picks seats from the programme and reaches the payment step', () => {
		const { screening } = testData!;
		cy.visit(programmeDayPath(new Date(screening.screeningDateTime)));

		cy.contains(screening.name).click();
		cy.location('pathname').should('eq', screeningDetailsPath(screening.id));
		cy.contains('a', BOOK_TICKET_LABEL).click();
		cy.location('pathname').should('eq', seatPickerPath(screening.id));
		seatButton('D', 6).click();
		seatButton('D', 7).click();
		cy.contains('button', CONTINUE_TO_SUMMARY_LABEL).click();

		cy.location('pathname').should('eq', orderSummaryPath(screening.id));
		cy.contains('button', withPlainSpaces(payLabel(2 * screening.ticketPrice))).should('be.enabled');
	});
});
