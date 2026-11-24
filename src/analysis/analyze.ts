import { findRepoRoot, parseLog, readLog } from '../git';
import { filterCommits, textPaths } from './filters';
import { buildIndex } from './historyIndex';
import { hotspots } from './hotspots';
import { countAllLines } from './lineCounts';
import type { Analysis } from './models';

const HOTSPOT_LIMIT = 20;

export const analyze = async (folder: string, months: number): Promise<Analysis> => {
	const root = await findRepoRoot(folder);
	const commits = parseLog(await readLog(root, months));
	const lines = await countAllLines(root, textPaths(commits));
	const index = buildIndex(filterCommits(commits, lines));
	return { root, hotspots: hotspots(index, lines, HOTSPOT_LIMIT), index };
};
