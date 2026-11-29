import { byPath } from './byPath';
import type { Analysis, Hotspot, HotspotOptions, SortKey } from './models';

export const byRank = (sortBy: SortKey) => (a: Hotspot, b: Hotspot): number =>
	b[sortBy] - a[sortBy] || b.score - a.score || byPath(a, b);

export const hotspots = (
	{ index, lines, changedLines, lastChanged }: Pick<Analysis, 'index' | 'lines' | 'changedLines' | 'lastChanged'>,
	{ sortBy, hidden, limit }: HotspotOptions,
): Hotspot[] =>
	[...index]
		.filter(([path]) => !hidden(path))
		.map(([path, touching]): Hotspot => {
			const commits = touching.length;
			const lineCount = lines.get(path) ?? 0;
			return {
				path,
				commits,
				lines: lineCount,
				changedLines: changedLines.get(path) ?? 0,
				score: commits * lineCount,
				lastChanged: lastChanged.get(path) ?? 0,
			};
		})
		.sort(byRank(sortBy))
		.slice(0, limit);
