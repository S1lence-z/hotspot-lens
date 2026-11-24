import type { Commit } from '../git';

export interface Hotspot {
	path: string;
	commits: number;
	lines: number;
	score: number;
}

export interface CoChange {
	path: string;
	shared: number;
	/** Share of the active file's commits, 0–100. */
	percent: number;
}

/** File path → commits that touched it. */
export type HistoryIndex = ReadonlyMap<string, readonly Commit[]>;

export interface Analysis {
	root: string;
	hotspots: Hotspot[];
	index: HistoryIndex;
}
