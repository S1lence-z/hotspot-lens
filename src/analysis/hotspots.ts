import { byPath } from './byPath';
import type { HistoryIndex, Hotspot } from './models';

export const hotspots = (
	index: HistoryIndex,
	lines: ReadonlyMap<string, number>,
	limit: number,
): Hotspot[] =>
	[...index]
		.map(([path, touching]): Hotspot => {
			const commits = touching.length;
			const lineCount = lines.get(path) ?? 0;
			return { path, commits, lines: lineCount, score: commits * lineCount };
		})
		.sort((a, b) => b.score - a.score || byPath(a, b))
		.slice(0, limit);
