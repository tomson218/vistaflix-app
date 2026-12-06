type PageTitleProps = {
	title: string;
	description: string;
};

// The h1 of a simple page with a one-line description under it.
export const PageTitle = ({ title, description }: PageTitleProps) => (
	<hgroup>
		<h1 className='text-3xl font-bold tracking-tight'>{title}</h1>
		<p className='text-sm text-muted-foreground'>{description}</p>
	</hgroup>
);
