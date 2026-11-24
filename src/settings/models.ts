import type { SortKey } from '../analysis';

export interface Settings {
	days: number;
	/** Glob patterns hidden from every panel. */
	exclude: string[];
	/** Glob patterns hidden from Hotspots only. */
	excludeFromHotspots: string[];
	sortBy: SortKey;
	/** Missed Companions: smallest share of an edited file's commits, 1–100. */
	missedMinPercent: number;
	missedMinCommits: number;
}

/** Must match the defaults in package.json. */
export const DEFAULT_SETTINGS: Settings = {
	days: 182,
	exclude: [],
	excludeFromHotspots: [
		'**/*.test.*',
		'**/*.spec.*',
		'**/*_test.*',
		'**/test_*.*',
		'**/test/**',
		'**/tests/**',
		'**/__tests__/**',
	],
	sortBy: 'score',
	missedMinPercent: 50,
	missedMinCommits: 5,
};
