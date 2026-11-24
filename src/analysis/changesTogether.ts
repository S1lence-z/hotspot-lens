import { byPath } from './byPath';
import { companions } from './companions';
import type { CoChange, HistoryIndex } from './models';

const MIN_SHARED_COMMITS = 2;

export const changesTogether = (index: HistoryIndex, file: string, limit: number): CoChange[] =>
	companions(index, file)
		.filter(({ shared }) => shared >= MIN_SHARED_COMMITS)
		.sort((a, b) => b.shared - a.shared || byPath(a, b))
		.slice(0, limit);
