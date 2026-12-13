import type { ComponentProps } from 'react';
import { PLACEHOLDER_IMAGE_URL, getImageUrl } from '@/shared/utils/getImageUrl';

// A movie image that shows the placeholder when the path is empty or the image fails to load.
// `path` is a full URL or a TMDB path; empty means "no artwork".
export const FallbackImage = ({
	path,
	alt = '',
	...props
}: Omit<ComponentProps<'img'>, 'src' | 'onError'> & { path?: string | null }) => (
	<img
		src={getImageUrl(path)}
		alt={alt}
		// Switch to the placeholder only once, so a failing placeholder can't cause a loop.
		onError={event => {
			const image = event.currentTarget;
			const isShowingPlaceholder = image.dataset.placeholder === 'true';

			if (isShowingPlaceholder) return;
			image.dataset.placeholder = 'true';
			image.src = PLACEHOLDER_IMAGE_URL;
		}}
		{...props}
	/>
);
