import { useState } from 'react';

// The time the component first rendered, the same on every later render.
// useState runs the initializer once and keeps its value; there's no setter because the time never changes.
// (Date.now() in render would change on every render, and refs can't be read during render.)
export const useMountTime = () => {
	const [mountTime] = useState(() => new Date());

	return mountTime;
};
