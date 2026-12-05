import { Link } from 'react-router';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { LoginForm } from '@/features/auth/components/LoginForm';

const Login = () => {
	return (
		<AuthLayout
			title='Log in'
			description='Log in to browse screenings and book your seat.'
			footer={
				<p>
					Don&apos;t have an account?{' '}
					<Link to='/register' className='font-medium text-primary underline-offset-4 hover:underline'>
						Sign up
					</Link>
				</p>
			}>
			<LoginForm />
		</AuthLayout>
	);
};

export default Login;
