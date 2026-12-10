import { LOGIN_FIELDS, REGISTER_ACCOUNT_FIELDS, REGISTER_NAME_FIELDS } from '@/features/auth/constants/authFields';
import {
	CREATE_ACCOUNT_LABEL,
	INVALID_CREDENTIALS_MESSAGE,
	LOG_IN_LABEL,
	LOG_OUT_LABEL,
} from '@/features/auth/constants/authText';
import type { Login, RegisterFormValues } from '@/features/auth/types/Auth';
import { ADMIN_MOVIES_PATH, HOME_PATH, LOGIN_PATH, REGISTER_PATH, TICKETS_PATH } from '@/shared/constants/routes';
import { ADMIN, logInAs, newCustomer, registerByApi } from '../support/api';

const fillLoginForm = (credentials: Login) => {
	LOGIN_FIELDS.forEach(({ id, name }) => cy.get(`#${id}`).type(credentials[name]));
};

describe('accounts', () => {
	it('signs up a new customer and opens the programme', () => {
		const customer = newCustomer();
		const values: RegisterFormValues = { ...customer, confirmPassword: customer.password };
		cy.visit(REGISTER_PATH);

		[...REGISTER_NAME_FIELDS, ...REGISTER_ACCOUNT_FIELDS].forEach(({ id, name }) =>
			cy.get(`#${id}`).type(values[name]),
		);
		cy.contains('button', CREATE_ACCOUNT_LABEL).click();

		cy.location('pathname').should('eq', HOME_PATH);
	});

	it('logs in through the form', () => {
		const customer = newCustomer();
		registerByApi(customer);
		cy.clearAllCookies();
		cy.visit(LOGIN_PATH);

		fillLoginForm(customer);
		cy.contains('button', LOG_IN_LABEL).click();

		cy.location('pathname').should('eq', HOME_PATH);
	});

	it('refuses a wrong password', () => {
		cy.visit(LOGIN_PATH);

		fillLoginForm({ email: ADMIN.email, password: 'Wrong123!' });
		cy.contains('button', LOG_IN_LABEL).click();

		cy.contains('[role="alert"]', INVALID_CREDENTIALS_MESSAGE).should('be.visible');
	});

	it('logs out, after which the account pages ask to log in again', () => {
		const customer = newCustomer();
		registerByApi(customer);
		logInAs(customer);
		cy.visit(HOME_PATH);

		cy.contains('button', LOG_OUT_LABEL).click();
		cy.location('pathname').should('eq', LOGIN_PATH);
		cy.visit(TICKETS_PATH);

		cy.location('pathname').should('eq', LOGIN_PATH);
	});

	it('keeps customers out of the admin panel', () => {
		const customer = newCustomer();
		registerByApi(customer);
		logInAs(customer);

		cy.visit(ADMIN_MOVIES_PATH);

		cy.location('pathname').should('eq', HOME_PATH);
	});
});
