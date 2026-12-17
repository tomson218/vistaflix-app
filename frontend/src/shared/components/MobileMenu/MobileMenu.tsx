import { useEffect, useId, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LogoutButton } from '@/features/auth/components/LogoutButton/LogoutButton';
import { cn } from '@/lib/utils';
import { useAccountLinks } from '@/shared/hooks/useAccountLinks';
import { NavButtonLink } from '@/shared/components/NavButtonLink';
import { CLOSE_MENU_LABEL, MENU_NAV_LABEL, OPEN_MENU_LABEL } from '@/shared/constants/navText';

const ESCAPE_KEY = 'Escape';

// The account links behind a hamburger button, for screens too narrow for the bar. It closes on a link,
// on Escape (focus goes back to the button) and on a click anywhere else.
export const MobileMenu = ({
	// E.g. "md:hidden", to show the menu only on narrow screens.
	className,
}: {
	className?: string;
}) => {
	const links = useAccountLinks();
	const [isOpen, setIsOpen] = useState(false);
	const menuId = useId();
	const navRef = useRef<HTMLElement>(null);
	const toggleButtonRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!isOpen) return;

		const handleCloseMenuKeyDown = (event: KeyboardEvent) => {
			const isEscape = event.key === ESCAPE_KEY;

			if (isEscape) {
				setIsOpen(false);
				toggleButtonRef.current?.focus();
			}
		};

		const handleCloseMenuPointerDown = (event: PointerEvent) => {
			const isInsideMenu = navRef.current?.contains(event.target as Node) ?? false;

			if (!isInsideMenu) {
				setIsOpen(false);
			}
		};

		document.addEventListener('keydown', handleCloseMenuKeyDown);
		document.addEventListener('pointerdown', handleCloseMenuPointerDown);

		return () => {
			document.removeEventListener('keydown', handleCloseMenuKeyDown);
			document.removeEventListener('pointerdown', handleCloseMenuPointerDown);
		};
	}, [isOpen]);

	const handleToggleMenuClick = () => setIsOpen(wasOpen => !wasOpen);
	const handleCloseMenuClick = () => setIsOpen(false);

	return (
		<nav ref={navRef} aria-label={MENU_NAV_LABEL} className={cn('relative', className)}>
			<Button
				ref={toggleButtonRef}
				type='button'
				variant='ghost'
				size='icon'
				aria-label={isOpen ? CLOSE_MENU_LABEL : OPEN_MENU_LABEL}
				aria-expanded={isOpen}
				aria-controls={menuId}
				onClick={handleToggleMenuClick}>
				{isOpen ? <X aria-hidden='true' /> : <Menu aria-hidden='true' />}
			</Button>

			{isOpen && (
				<ul
					id={menuId}
					className='absolute top-full right-0 z-50 mt-2 grid w-56 gap-1 rounded-lg border bg-popover p-2 text-popover-foreground shadow-lg'>
					{links.map(({ to, label, icon }) => (
						<li key={to}>
							<NavButtonLink
								to={to}
								icon={icon}
								className='w-full justify-start'
								onClick={handleCloseMenuClick}>
								{label}
							</NavButtonLink>
						</li>
					))}
					<li className='mt-1 border-t pt-2'>
						<LogoutButton className='w-full justify-start' />
					</li>
				</ul>
			)}
		</nav>
	);
};
