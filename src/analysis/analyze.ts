import { findRepoRoot, parseLog, readLog } from '../git';
import { sumChangedLines } from './changedLines';
import { filterCommits, textPaths } from './filters';
import { matcher } from './globs';
import { buildIndex } from './historyIndex';
import { latestChanges } from './lastChanged';
import { countAllLines } from './lineCounts';
import type { Analysis, AnalyzeOptions } from './models';

export const analyze = async (folder: string, { days, exclude }: AnalyzeOptions): Promise<Analysis> => {
	const root = await findRepoRoot(folder);
	const commits = parseLog(await readLog(root, days));
	const lines = await countAllLines(root, textPaths(commits, matcher(exclude)));
	const kept = filterCommits(commits, lines);
	return {
		root,
		lines,
		changedLines: sumChangedLines(kept),
		lastChanged: latestChanges(kept),
		index: buildIndex(kept),
	};
};
