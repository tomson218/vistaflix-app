import { useEffect, useRef, useState } from 'react';
import { clamp } from '@/shared/utils/clamp';

// Google draws its button at a fixed pixel width and only accepts 200-400 px.
const GOOGLE_BUTTON_MIN_WIDTH = 200;
const GOOGLE_BUTTON_MAX_WIDTH = 400;

const clampGoogleButtonWidth = (width: number) =>
	clamp(Math.round(width), GOOGLE_BUTTON_MIN_WIDTH, GOOGLE_BUTTON_MAX_WIDTH);

// Follows the width of the form, so the Google button lines up with the submit button above it.
export const useFormWidth = () => {
	const containerRef = useRef<HTMLElement>(null);
	const [width, setWidth] = useState<number>(GOOGLE_BUTTON_MAX_WIDTH);

	useEffect(() => {
		const container = containerRef.current;
		const isMounted = container !== null;

		if (!isMounted) return;

		const observer = new ResizeObserver(([entry]) => setWidth(clampGoogleButtonWidth(entry.contentRect.width)));
		observer.observe(container);

		return () => observer.disconnect();
	}, []);

	return [containerRef, width] as const;
};
