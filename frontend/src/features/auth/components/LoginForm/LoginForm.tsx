import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/shared/components/FormField';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useLoginUserMutation } from '@/features/auth/api/mutations/useLoginUserMutation';
import { loginSchema } from '@/features/auth/schemas/authSchema';
import { applyServerErrors } from '@/features/auth/utils/applyServerErrors';
import { useCompleteLogin } from '@/features/auth/hooks/useCompleteLogin';
import { HTTP_UNAUTHORIZED, getResponseStatus } from '@/shared/utils/httpErrors';

export const LoginForm = () => {
	const completeLogin = useCompleteLogin();
	const { mutate: loginUser, isPending } = useLoginUserMutation();

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: '', password: '' },
		mode: 'onTouched',
	});

	const onSubmit = handleSubmit(credentials =>
		loginUser(credentials, {
			onSuccess: completeLogin,
			onError: error => {
				// The login endpoint answers wrong credentials with an empty 401.
				const responseStatus = getResponseStatus(error);
				const isWrongCredentials = responseStatus === HTTP_UNAUTHORIZED;

				if (isWrongCredentials) {
					setError('root.server', { message: 'Invalid e-mail or password.' });
					return;
				}

				applyServerErrors(error, setError, ['email', 'password']);
			},
		}),
	);

	return (
		<form onSubmit={onSubmit} noValidate className='grid gap-4'>
			<FormField
				id='login-email'
				label='E-mail'
				type='email'
				autoComplete='email'
				error={errors.email?.message}
				{...register('email')}
			/>
			<FormField
				id='login-password'
				label='Password'
				type='password'
				autoComplete='current-password'
				error={errors.password?.message}
				{...register('password')}
			/>

			{errors.root?.server && (
				<p role='alert' className='text-sm text-destructive'>
					{errors.root.server.message}
				</p>
			)}

			<Button type='submit' disabled={isPending} className='w-full'>
				{isPending && <Spinner />}
				Log in
			</Button>
		</form>
	);
};
