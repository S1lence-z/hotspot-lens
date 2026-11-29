import type { Commit } from '../git';

/** Time of the newest commit per path, in Unix seconds. */
export const latestChanges = (commits: readonly Commit[]): Map<string, number> => {
	const latest = new Map<string, number>();
	for (const { time, files } of commits) {
		for (const { path } of files) {
			latest.set(path, Math.max(latest.get(path) ?? 0, time));
		}
	}
	return latest;
};
