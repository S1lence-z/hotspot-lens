export const byPath = (a: { path: string }, b: { path: string }): number =>
	a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
