import { AuthLayout } from '@/features/auth/components/AuthLayout/AuthLayout';
import { AuthSwitchPrompt } from '@/features/auth/components/AuthSwitchPrompt/AuthSwitchPrompt';
import { LoginForm } from '@/features/auth/components/LoginForm/LoginForm';
import { REGISTER_PATH } from '@/shared/constants/routes';

const Login = () => {
	return (
		<AuthLayout
			title='Log in'
			description='Log in to browse screenings and book your seat.'
			footer={<AuthSwitchPrompt question="Don't have an account?" linkLabel='Sign up' to={REGISTER_PATH} />}>
			<LoginForm />
		</AuthLayout>
	);
};

export default Login;
