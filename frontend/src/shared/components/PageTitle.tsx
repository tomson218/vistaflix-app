// The h1 of a simple page with a one-line description under it.
export const PageTitle = ({ title, description }: { title: string; description: string }) => (
	<hgroup>
		<h1 className='text-3xl font-bold tracking-tight'>{title}</h1>
		<p className='text-sm text-muted-foreground'>{description}</p>
	</hgroup>
);
