import { AuthLayout } from '@/features/auth/components/AuthLayout/AuthLayout';
import { AuthSwitchPrompt } from '@/features/auth/components/AuthSwitchPrompt/AuthSwitchPrompt';
import { RegisterForm } from '@/features/auth/components/RegisterForm/RegisterForm';
import { LOGIN_PATH } from '@/shared/constants/routes';

const Register = () => {
	return (
		<AuthLayout
			title='Create an account'
			description='Sign up to book seats for upcoming screenings.'
			footer={<AuthSwitchPrompt question='Already have an account?' linkLabel='Log in' to={LOGIN_PATH} />}>
			<RegisterForm />
		</AuthLayout>
	);
};

export default Register;
