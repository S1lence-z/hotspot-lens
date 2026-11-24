import { byPath } from './byPath';
import type { CoChange, HistoryIndex } from './models';

const MIN_SHARED_COMMITS = 2;

export const changesTogether = (index: HistoryIndex, file: string, limit: number): CoChange[] => {
	const touching = index.get(file) ?? [];
	const shared = new Map<string, number>();
	for (const { files } of touching) {
		for (const { path } of files) {
			if (path !== file) {
				shared.set(path, (shared.get(path) ?? 0) + 1);
			}
		}
	}
	return [...shared]
		.filter(([, count]) => count >= MIN_SHARED_COMMITS)
		.map(([path, count]): CoChange => ({
			path,
			shared: count,
			percent: Math.round((count / touching.length) * 100),
		}))
		.sort((a, b) => b.shared - a.shared || byPath(a, b))
		.slice(0, limit);
};
