import type { CoChange, HistoryIndex } from './models';

/** Every file that shares a commit with `file`, unordered. */
export const companions = (index: HistoryIndex, file: string): CoChange[] => {
	const touching = index.get(file) ?? [];
	const shared = new Map<string, number>();
	for (const { files } of touching) {
		for (const { path } of files) {
			if (path !== file) {
				shared.set(path, (shared.get(path) ?? 0) + 1);
			}
		}
	}
	return [...shared].map(([path, count]): CoChange => ({
		path,
		shared: count,
		percent: Math.round((count / touching.length) * 100),
	}));
};
