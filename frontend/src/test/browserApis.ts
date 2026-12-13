// Browser APIs that jsdom lacks but the app's components use (the day picker's carousel, scrolling).

class ResizeObserverStub {
	observe() {}
	unobserve() {}
	disconnect() {}
}

class IntersectionObserverStub extends ResizeObserverStub {
	takeRecords() {
		return [];
	}
}

const matchMediaStub = (query: string): MediaQueryList =>
	({
		matches: false,
		media: query,
		onchange: null,
		addListener: () => {},
		removeListener: () => {},
		addEventListener: () => {},
		removeEventListener: () => {},
		dispatchEvent: () => false,
	}) as MediaQueryList;

export const installBrowserApis = () => {
	globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
	globalThis.IntersectionObserver ??= IntersectionObserverStub as unknown as typeof IntersectionObserver;
	window.matchMedia ??= matchMediaStub;
	Element.prototype.scrollIntoView ??= () => {};
};
