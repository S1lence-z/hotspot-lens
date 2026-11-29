import { SORT_KEYS } from '../analysis';
import { DEFAULT_SETTINGS, LAYOUTS } from './models';
import type { Settings } from './models';

/** Dates before 1970 are outside what git accepts. */
export const MAX_DAYS = 18250;
export const MAX_COMMITS = 1000;

const integer = (value: unknown, min: number, max: number, fallback: number): number =>
	typeof value === 'number' && Number.isFinite(value)
		? Math.min(max, Math.max(min, Math.floor(value)))
		: fallback;

/** A leading `!` would negate the pattern and so hide every other file. */
export const isPattern = (pattern: string): boolean => pattern !== '' && !pattern.startsWith('!');

const patterns = (value: unknown, fallback: readonly string[]): string[] =>
	Array.isArray(value)
		? value
			.filter((pattern: unknown): pattern is string => typeof pattern === 'string')
			.map((pattern) => pattern.trim())
			.filter(isPattern)
		: [...fallback];

/** settings.json can hold any value, whatever the schema says. */
export const sanitize = (raw: Partial<Record<keyof Settings, unknown>>): Settings => ({
	days: integer(raw.days, 1, MAX_DAYS, DEFAULT_SETTINGS.days),
	exclude: patterns(raw.exclude, DEFAULT_SETTINGS.exclude),
	excludeFromHotspots: patterns(raw.excludeFromHotspots, DEFAULT_SETTINGS.excludeFromHotspots),
	sortBy: SORT_KEYS.find((key) => key === raw.sortBy) ?? DEFAULT_SETTINGS.sortBy,
	viewAs: LAYOUTS.find((layout) => layout === raw.viewAs) ?? DEFAULT_SETTINGS.viewAs,
	missedMinPercent: integer(raw.missedMinPercent, 1, 100, DEFAULT_SETTINGS.missedMinPercent),
	missedMinCommits: integer(raw.missedMinCommits, 2, MAX_COMMITS, DEFAULT_SETTINGS.missedMinCommits),
});
