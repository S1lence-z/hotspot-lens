import type { Commit } from '../git';
import { byRank } from './hotspots';
import type { Analysis, FolderHotspot, HotspotOptions } from './models';

/** The folder a file sits in directly; `''` for the repo root. */
export const folderOf = (path: string): string => path.slice(0, Math.max(0, path.lastIndexOf('/')));

interface Totals {
	files: number;
	commits: Set<Commit>;
	lines: number;
	changedLines: number;
	lastChanged: number;
}

/** Ranks folders by the files directly in them. A commit touching several of them counts once. */
export const folderHotspots = (
	{ index, lines, changedLines, lastChanged }: Pick<Analysis, 'index' | 'lines' | 'changedLines' | 'lastChanged'>,
	{ sortBy, hidden, limit }: HotspotOptions,
): FolderHotspot[] => {
	const folders = new Map<string, Totals>();
	for (const [path, touching] of index) {
		if (hidden(path)) {
			continue;
		}
		const folder = folderOf(path);
		const totals = folders.get(folder) ?? { files: 0, commits: new Set(), lines: 0, changedLines: 0, lastChanged: 0 };
		folders.set(folder, totals);
		totals.files++;
		touching.forEach((commit) => totals.commits.add(commit));
		totals.lines += lines.get(path) ?? 0;
		totals.changedLines += changedLines.get(path) ?? 0;
		totals.lastChanged = Math.max(totals.lastChanged, lastChanged.get(path) ?? 0);
	}
	return [...folders]
		.map(([path, { commits, ...totals }]): FolderHotspot => ({
			path,
			...totals,
			commits: commits.size,
			score: commits.size * totals.lines,
		}))
		.sort(byRank(sortBy))
		.slice(0, limit);
};
