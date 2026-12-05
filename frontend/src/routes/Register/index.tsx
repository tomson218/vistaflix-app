import { Link } from 'react-router';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { RegisterForm } from '@/features/auth/components/RegisterForm';

const Register = () => {
	return (
		<AuthLayout
			title='Create an account'
			description='Sign up to book seats for upcoming screenings.'
			footer={
				<p>
					Already have an account?{' '}
					<Link to='/' className='font-medium text-primary underline-offset-4 hover:underline'>
						Log in
					</Link>
				</p>
			}>
			<RegisterForm />
		</AuthLayout>
	);
};

export default Register;
