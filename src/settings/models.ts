import type { SortKey } from '../analysis';

export interface Settings {
	days: number;
	/** Glob patterns hidden from every panel. */
	exclude: string[];
	/** Glob patterns hidden from Hotspots only. */
	excludeFromHotspots: string[];
	sortBy: SortKey;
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
};
