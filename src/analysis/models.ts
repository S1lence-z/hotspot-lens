import type { Commit } from '../git';
import type { PathTest } from './globs';

export interface Hotspot {
	path: string;
	commits: number;
	lines: number;
	/** Added plus deleted over all analyzed commits. */
	changedLines: number;
	score: number;
	/** Newest analyzed commit, in Unix seconds. */
	lastChanged: number;
}

/** Totals of the files directly in a folder; `path` is `''` for the repo root. */
export interface FolderHotspot extends Hotspot {
	files: number;
}

export interface CoChange {
	path: string;
	shared: number;
	/** Share of the other file's commits, 0–100. */
	percent: number;
}

export interface MissedCompanion extends CoChange {
	/** The edited file with the strongest link to this one. */
	because: string;
	/** How many other edited files point to this one too. */
	others: number;
}

export interface MissedOptions {
	minPercent: number;
	minCommits: number;
	limit: number;
}

/** File path → commits that touched it. */
export type HistoryIndex = ReadonlyMap<string, readonly Commit[]>;

export interface Analysis {
	root: string;
	index: HistoryIndex;
	/** Line count of every analyzed file. */
	lines: ReadonlyMap<string, number>;
	changedLines: ReadonlyMap<string, number>;
	lastChanged: ReadonlyMap<string, number>;
}

export interface AnalyzeOptions {
	days: number;
	/** Glob patterns of files left out of the analysis. */
	exclude: readonly string[];
}

export const SORT_KEYS = ['score', 'commits', 'changedLines', 'lines'] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface HotspotOptions {
	sortBy: SortKey;
	hidden: PathTest;
	limit: number;
}
