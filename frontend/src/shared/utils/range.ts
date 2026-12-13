// [0, 1, ..., length - 1]: a readable way to repeat something a fixed number of times.
export const range = (length: number) => [...Array(length).keys()];
