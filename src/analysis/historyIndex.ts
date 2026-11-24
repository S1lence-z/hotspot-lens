import type { Commit } from '../git';
import type { HistoryIndex } from './models';

export const buildIndex = (commits: readonly Commit[]): HistoryIndex => {
	const index = new Map<string, Commit[]>();
	for (const commit of commits) {
		for (const { path } of commit.files) {
			const touching = index.get(path);
			if (touching) {
				touching.push(commit);
			} else {
				index.set(path, [commit]);
			}
		}
	}
	return index;
};
