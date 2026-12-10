import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/shared/components/FormField';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { CREATE_ACCOUNT_LABEL } from '@/features/auth/constants/authText';
import { useRegisterUserMutation } from '@/features/auth/api/mutations/useRegisterUserMutation';
import { registerFormSchema } from '@/features/auth/schemas/authSchema';
import { applyServerErrors } from '@/shared/utils/applyServerErrors';
import { useCompleteLogin } from '@/features/auth/hooks/useCompleteLogin';
import { REGISTER_ACCOUNT_FIELDS, REGISTER_NAME_FIELDS } from '@/features/auth/constants/authFields';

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
	const handleCreateAccountSubmit = handleSubmit(({ confirmPassword: _confirmPassword, ...newUser }) =>
		registerUser(newUser, {
			onSuccess: completeLogin,
			onError: error => applyServerErrors(error, setError, REGISTER_FIELDS),
		}),
	);

	return (
		<form onSubmit={handleCreateAccountSubmit} noValidate className='grid gap-4'>
			<fieldset className='grid gap-4 sm:grid-cols-2'>
				<legend className='sr-only'>Full name</legend>
				{REGISTER_NAME_FIELDS.map(({ name, ...field }) => (
					<FormField key={name} {...field} error={errors[name]?.message} {...register(name)} />
				))}
			</fieldset>
			{REGISTER_ACCOUNT_FIELDS.map(({ name, ...field }) => (
				<FormField key={name} {...field} error={errors[name]?.message} {...register(name)} />
			))}

			{errors.root?.server && (
				<p role='alert' className='text-sm text-destructive'>
					{errors.root.server.message}
				</p>
			)}

			<Button type='submit' disabled={isPending} className='w-full'>
				{isPending && <Spinner />}
				{CREATE_ACCOUNT_LABEL}
			</Button>
		</form>
	);
};
