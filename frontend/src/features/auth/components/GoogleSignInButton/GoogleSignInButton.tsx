import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { useEffect, useRef, useState } from 'react';
import { useGoogleLoginMutation } from '@/features/auth/api/mutations/useGoogleLoginMutation';
import { useCompleteLogin } from '@/features/auth/hooks/useCompleteLogin';
import { GoogleIcon } from '@/features/auth/components/GoogleSignInButton/GoogleIcon';
import { Button } from '@/components/ui/button';

const GOOGLE_CLIENT_ID: string | undefined = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// Google draws its button at a fixed pixel width and only accepts 200-400 px.
const GOOGLE_BUTTON_MIN_WIDTH = 200;
const GOOGLE_BUTTON_MAX_WIDTH = 400;

const clampGoogleButtonWidth = (width: number) =>
	Math.min(Math.max(Math.round(width), GOOGLE_BUTTON_MIN_WIDTH), GOOGLE_BUTTON_MAX_WIDTH);

// Follows the width of the form, so the Google button lines up with the submit button above it.
const useFormWidth = () => {
	const containerRef = useRef<HTMLElement>(null);
	const [width, setWidth] = useState(GOOGLE_BUTTON_MAX_WIDTH);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const observer = new ResizeObserver(([entry]) => setWidth(clampGoogleButtonWidth(entry.contentRect.width)));
		observer.observe(container);

		return () => observer.disconnect();
	}, []);

	return [containerRef, width] as const;
};

const GOOGLE_ERROR = 'Google sign-in failed. Please try again or use your e-mail and password.';

// "Sign in with Google" via Google Identity Services. Google returns an ID token in the browser,
// which the backend verifies before issuing the usual session cookies.
const GoogleSignIn = () => {
	const completeLogin = useCompleteLogin();
	const { mutate: loginWithGoogle } = useGoogleLoginMutation();
	const [error, setError] = useState<string | null>(null);
	const [containerRef, buttonWidth] = useFormWidth();

	return (
		<section ref={containerRef} aria-label='Sign in with Google' className='grid justify-items-center gap-2'>
			<GoogleLogin
				text='continue_with'
				theme='filled_black'
				shape='rectangular'
				width={buttonWidth}
				onSuccess={({ credential }) => {
					if (!credential) {
						setError(GOOGLE_ERROR);
						return;
					}

					setError(null);
					loginWithGoogle(
						{ idToken: credential },
						{
							onSuccess: completeLogin,
							onError: () => setError(GOOGLE_ERROR),
						},
					);
				}}
				onError={() => setError(GOOGLE_ERROR)}
			/>
			{error && (
				<p role='alert' className='text-center text-sm text-destructive'>
					{error}
				</p>
			)}
		</section>
	);
};

// Shown when no client id is configured: the same button, disabled, so the login page keeps its layout
// and it's clear Google sign-in exists but isn't switched on.
const GoogleSignInUnavailable = () => (
	<section aria-label='Sign in with Google' className='grid justify-items-center gap-2'>
		<Button
			type='button'
			variant='outline'
			disabled
			aria-describedby='google-unavailable-note'
			className='w-full gap-3'>
			<GoogleIcon className='size-4' />
			Continue with Google
		</Button>
		<p id='google-unavailable-note' className='text-center text-xs text-muted-foreground'>
			Google sign-in isn&apos;t set up yet.
		</p>
	</section>
);

const OrSeparator = () => (
	<p className='flex items-center gap-3 text-xs uppercase text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border'>
		or
	</p>
);

// The live Google button needs a client id (VITE_GOOGLE_CLIENT_ID); without one a disabled stand-in is shown.
export const GoogleSignInButton = () => {
	if (!GOOGLE_CLIENT_ID) {
		return (
			<>
				<OrSeparator />
				<GoogleSignInUnavailable />
			</>
		);
	}

	return (
		<GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID} locale='en'>
			<OrSeparator />
			<GoogleSignIn />
		</GoogleOAuthProvider>
	);
};
