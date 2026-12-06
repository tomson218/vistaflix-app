import { Link } from 'react-router';

type AuthSwitchPromptProps = {
	question: string;
	linkLabel: string;
	to: string;
};

// "Don't have an account? Sign up" – the link between the login and register pages.
export const AuthSwitchPrompt = ({ question, linkLabel, to }: AuthSwitchPromptProps) => (
	<p>
		{question}{' '}
		<Link to={to} className='font-medium text-primary underline-offset-4 hover:underline'>
			{linkLabel}
		</Link>
	</p>
);
