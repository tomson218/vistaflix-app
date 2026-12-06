// Keeps a number between min and max, e.g. clamp(450, 200, 400) -> 400.
export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
