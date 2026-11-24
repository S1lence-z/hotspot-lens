import { byPath } from './byPath';
import { companions } from './companions';
import type { HistoryIndex, MissedCompanion, MissedOptions } from './models';

const strongestFirst = (a: MissedCompanion, b: MissedCompanion): number =>
	b.percent - a.percent || b.shared - a.shared || byPath(a, b);

/** Unedited files that usually change with the edited ones. */
export const missedCompanions = (
	index: HistoryIndex,
	edited: ReadonlySet<string>,
	{ minPercent, minCommits, limit }: MissedOptions,
): MissedCompanion[] => {
	const missed = new Map<string, MissedCompanion>();
	for (const because of [...edited].sort()) {
		for (const { path, shared, percent } of companions(index, because)) {
			if (edited.has(path) || shared < minCommits || percent < minPercent) {
				continue;
			}
			const known = missed.get(path);
			const candidate = { path, shared, percent, because, others: known ? known.others + 1 : 0 };
			missed.set(
				path,
				known && strongestFirst(known, candidate) <= 0 ? { ...known, others: candidate.others } : candidate,
			);
		}
	}
	return [...missed.values()].sort(strongestFirst).slice(0, limit);
};
