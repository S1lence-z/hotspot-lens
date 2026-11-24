import { DEFAULT_SETTINGS } from './models';
import type { Settings } from './models';

/** Dates before 1970 are outside what git accepts. */
export const MAX_DAYS = 18250;

const integer = (value: unknown, min: number, max: number, fallback: number): number =>
	typeof value === 'number' && Number.isFinite(value)
		? Math.min(max, Math.max(min, Math.floor(value)))
		: fallback;

/** settings.json can hold any value, whatever the schema says. */
export const sanitize = (raw: Partial<Record<keyof Settings, unknown>>): Settings => ({
	days: integer(raw.days, 1, MAX_DAYS, DEFAULT_SETTINGS.days),
});
