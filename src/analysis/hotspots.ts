import { byPath } from './byPath';
import type { Analysis, Hotspot, HotspotOptions } from './models';

export const hotspots = (
	{ index, lines, changedLines }: Pick<Analysis, 'index' | 'lines' | 'changedLines'>,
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
			};
		})
		.sort((a, b) => b[sortBy] - a[sortBy] || b.score - a.score || byPath(a, b))
		.slice(0, limit);
