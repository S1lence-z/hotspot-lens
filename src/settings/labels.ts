import type { SortKey } from '../analysis';
import type { Layout } from './models';

export const SORT_LABELS: Record<SortKey, string> = {
	score: 'Score',
	commits: 'Changes',
	changedLines: 'Lines changed',
	lines: 'File length',
};

export const LAYOUT_LABELS: Record<Layout, string> = {
	tree: 'Tree',
	list: 'List',
};

export interface Period {
	label: string;
	days: number;
}

export const PERIODS: readonly Period[] = [
	{ label: '2 weeks', days: 14 },
	{ label: '1 month', days: 30 },
	{ label: '3 months', days: 91 },
	{ label: '6 months', days: 182 },
	{ label: '12 months', days: 365 },
];

export const plural = (count: number, noun: string): string => `${count} ${noun}${count === 1 ? '' : 's'}`;

export const periodLabel = (days: number): string =>
	PERIODS.find((period) => period.days === days)?.label ?? plural(days, 'day');

export const patternsLabel = (patterns: readonly string[]): string =>
	patterns.length === 0 ? 'none' : plural(patterns.length, 'pattern');

const DAY_SECONDS = 86400;

/** How long ago `time` was; both in Unix seconds. */
export const ageLabel = (time: number, now: number): string => {
	const days = Math.floor((now - time) / DAY_SECONDS);
	if (days < 1) {
		return 'today';
	}
	if (days < 14) {
		return `${plural(days, 'day')} ago`;
	}
	return days < 60 ? `${Math.floor(days / 7)} weeks ago` : `${Math.floor(days / 30)} months ago`;
};
