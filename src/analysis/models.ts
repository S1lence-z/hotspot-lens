import type { Commit } from '../git';
import type { PathTest } from './globs';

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
	index: HistoryIndex;
	/** Line count of every analyzed file. */
	lines: ReadonlyMap<string, number>;
}

export interface AnalyzeOptions {
	days: number;
	/** Glob patterns of files left out of the analysis. */
	exclude: readonly string[];
}

export interface HotspotOptions {
	hidden: PathTest;
	limit: number;
}
