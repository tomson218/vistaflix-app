import { useEffect } from 'react';
import { useLocation, type Location } from 'react-router';

// Reports every navigation, so a test can check where the app went.
export const LocationSpy = ({ onLocationChange }: { onLocationChange: (location: Location) => void }) => {
	const location = useLocation();

	useEffect(() => onLocationChange(location), [location, onLocationChange]);

	return null;
};
