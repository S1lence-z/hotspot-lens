import type { Commit } from '../git';

/** Lines added plus lines deleted per path, over all commits. */
export const sumChangedLines = (commits: readonly Commit[]): Map<string, number> => {
	const totals = new Map<string, number>();
	for (const { path, changedLines } of commits.flatMap(({ files }) => files)) {
		totals.set(path, (totals.get(path) ?? 0) + changedLines);
	}
	return totals;
};
