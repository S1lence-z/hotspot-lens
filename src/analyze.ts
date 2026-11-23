import { buildIndex, filterCommits, hotspots, textPaths } from './analysis';
import type { HistoryIndex, Hotspot } from './analysis';
import { countAllLines } from './files';
import { findRepoRoot, readLog } from './git';
import { parseLog } from './parse';

export interface Analysis {
	root: string;
	hotspots: Hotspot[];
	index: HistoryIndex;
}

const HOTSPOT_LIMIT = 20;

export const analyze = async (folder: string, months: number): Promise<Analysis> => {
	const root = await findRepoRoot(folder);
	const commits = parseLog(await readLog(root, months));
	const lines = await countAllLines(root, textPaths(commits));
	const index = buildIndex(filterCommits(commits, lines));
	return { root, hotspots: hotspots(index, lines, HOTSPOT_LIMIT), index };
};
