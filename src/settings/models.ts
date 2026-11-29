import type { SortKey } from '../analysis';

export const LAYOUTS = ['tree', 'list'] as const;

export type Layout = (typeof LAYOUTS)[number];

export interface Settings {
	days: number;
	/** Glob patterns hidden from every panel. */
	exclude: string[];
	/** Glob patterns hidden from Hotspots only. */
	excludeFromHotspots: string[];
	sortBy: SortKey;
	/** Files grouped under their folders, or one flat list. */
	viewAs: Layout;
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
	viewAs: 'tree',
	missedMinPercent: 50,
	missedMinCommits: 5,
};
