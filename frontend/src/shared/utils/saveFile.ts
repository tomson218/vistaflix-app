// Hands a file the app fetched to the browser as a download, as a link with a `download` name would.
export const saveFile = (file: Blob, fileName: string) => {
	const url = URL.createObjectURL(file);
	const link = document.createElement('a');
	link.href = url;
	link.download = fileName;
	link.click();
	URL.revokeObjectURL(url);
};
