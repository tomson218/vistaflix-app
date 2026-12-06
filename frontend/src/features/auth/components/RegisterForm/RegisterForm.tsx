import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/shared/components/FormField';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useRegisterUserMutation } from '@/features/auth/api/mutations/useRegisterUserMutation';
import { registerFormSchema } from '@/features/auth/schemas/authSchema';
import { applyServerErrors } from '@/features/auth/utils/applyServerErrors';
import { useCompleteLogin } from '@/features/auth/hooks/useCompleteLogin';

const REGISTER_FIELDS = ['firstName', 'lastName', 'email', 'phoneNumber', 'password'] as const;

export const RegisterForm = () => {
	const completeLogin = useCompleteLogin();
	const { mutate: registerUser, isPending } = useRegisterUserMutation();

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(registerFormSchema),
		defaultValues: {
			firstName: '',
			lastName: '',
			email: '',
			phoneNumber: '',
			password: '',
			confirmPassword: '',
		},
		mode: 'onTouched',
	});

	// confirmPassword is only checked on the client, so it isn't sent to the backend.
	const onSubmit = handleSubmit(({ confirmPassword: _confirmPassword, ...newUser }) =>
		registerUser(newUser, {
			onSuccess: completeLogin,
			onError: error => applyServerErrors(error, setError, REGISTER_FIELDS),
		}),
	);

	return (
		<form onSubmit={onSubmit} noValidate className='grid gap-4'>
			<fieldset className='grid gap-4 sm:grid-cols-2'>
				<legend className='sr-only'>Full name</legend>
				<FormField
					id='register-first-name'
					label='First name'
					autoComplete='given-name'
					error={errors.firstName?.message}
					{...register('firstName')}
				/>
				<FormField
					id='register-last-name'
					label='Last name'
					autoComplete='family-name'
					error={errors.lastName?.message}
					{...register('lastName')}
				/>
			</fieldset>
			<FormField
				id='register-email'
				label='E-mail'
				type='email'
				autoComplete='email'
				error={errors.email?.message}
				{...register('email')}
			/>
			<FormField
				id='register-phone'
				label='Phone number'
				type='tel'
				autoComplete='tel'
				error={errors.phoneNumber?.message}
				{...register('phoneNumber')}
			/>
			<FormField
				id='register-password'
				label='Password'
				type='password'
				autoComplete='new-password'
				error={errors.password?.message}
				{...register('password')}
			/>
			<FormField
				id='register-confirm-password'
				label='Confirm password'
				type='password'
				autoComplete='new-password'
				error={errors.confirmPassword?.message}
				{...register('confirmPassword')}
			/>

			{errors.root?.server && (
				<p role='alert' className='text-sm text-destructive'>
					{errors.root.server.message}
				</p>
			)}

			<Button type='submit' disabled={isPending} className='w-full'>
				{isPending && <Spinner />}
				Create account
			</Button>
		</form>
	);
};
