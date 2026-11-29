import * as vscode from 'vscode';
import { SORT_KEYS } from '../analysis';
import type { SortKey } from '../analysis';
import { PERIODS, SORT_LABELS } from './labels';
import { isPattern, MAX_COMMITS, MAX_DAYS } from './sanitize';
import type { Layout } from './models';
import { readSettings, writeSetting } from './store';

/** The rows of the Settings panel. */
export type SettingRow = 'period' | 'sort' | 'layout' | 'missed' | 'excludeFromHotspots' | 'exclude';

const SORT_DETAILS: Record<SortKey, string> = {
	score: 'changes × file length',
	commits: 'commits that touched the file',
	changedLines: 'lines added + deleted',
	lines: 'lines in the file now',
};

const CURRENT = 'Current';

const askInteger = async (title: string, value: number, min: number, max: number): Promise<number | undefined> => {
	const input = await vscode.window.showInputBox({
		title,
		prompt: `A whole number from ${min} to ${max}.`,
		value: String(value),
		validateInput: (text) => {
			const number = Number(text);
			return /^\d+$/.test(text.trim()) && number >= min && number <= max
				? undefined
				: `Enter a whole number from ${min} to ${max}.`;
		},
	});
	return input === undefined ? undefined : Number(input);
};

const editPeriod = async (): Promise<void> => {
	const { days } = readSettings();
	const picked = await vscode.window.showQuickPick(
		[
			...PERIODS.map((period) => ({
				days: period.days,
				label: period.label,
				description: period.days === days ? CURRENT : undefined,
			})),
			{ days: undefined, label: 'Custom…', description: 'a number of days' },
		],
		{ title: 'Analyzed History' },
	);
	if (picked) {
		const chosen = picked.days ?? (await askInteger('Days of History', days, 1, MAX_DAYS));
		if (chosen !== undefined) {
			await writeSetting('days', chosen);
		}
	}
};

export const editSort = async (): Promise<void> => {
	const { sortBy } = readSettings();
	const picked = await vscode.window.showQuickPick(
		SORT_KEYS.map((key) => ({
			key,
			label: SORT_LABELS[key],
			description: SORT_DETAILS[key],
			detail: key === sortBy ? CURRENT : undefined,
		})),
		{ title: 'Sort Hotspots By' },
	);
	if (picked) {
		await writeSetting('sortBy', picked.key);
	}
};

export const setLayout = (layout: Layout): Promise<void> => writeSetting('viewAs', layout);

const toggleLayout = (): Promise<void> => setLayout(readSettings().viewAs === 'tree' ? 'list' : 'tree');

const editMissed = async (): Promise<void> => {
	const { missedMinPercent, missedMinCommits } = readSettings();
	const percent = await askInteger('Missed Companions (1/2): Minimum % of Commits', missedMinPercent, 1, 100);
	if (percent === undefined) {
		return;
	}
	const commits = await askInteger('Missed Companions (2/2): Minimum Shared Commits', missedMinCommits, 2, MAX_COMMITS);
	if (commits === undefined) {
		return;
	}
	await writeSetting('missedMinPercent', percent);
	await writeSetting('missedMinCommits', commits);
};

const editPatterns = async (key: 'exclude' | 'excludeFromHotspots', title: string): Promise<void> => {
	const patterns = readSettings()[key];
	const picked = await vscode.window.showQuickPick(
		[
			{ remove: undefined, label: '$(add) Add pattern…' },
			...patterns.map((pattern) => ({
				remove: pattern,
				label: `$(trash) ${pattern}`,
				description: 'remove',
			})),
		],
		{ title, placeHolder: 'Add a glob pattern, or pick one to remove it' },
	);
	if (!picked) {
		return;
	}
	if (picked.remove !== undefined) {
		await writeSetting(key, patterns.filter((pattern) => pattern !== picked.remove));
		return;
	}
	const added = await vscode.window.showInputBox({
		title,
		prompt: 'A glob pattern relative to the repository root.',
		placeHolder: '**/generated/**',
		validateInput: (text) =>
			text.trim() === '' || isPattern(text.trim()) ? undefined : 'A pattern must not start with "!".',
	});
	const pattern = added?.trim();
	if (pattern && !patterns.includes(pattern)) {
		await writeSetting(key, [...patterns, pattern]);
	}
};

const EDITORS: Record<SettingRow, () => Promise<void>> = {
	period: editPeriod,
	sort: editSort,
	layout: toggleLayout,
	missed: editMissed,
	excludeFromHotspots: () => editPatterns('excludeFromHotspots', 'Hide from Hotspots'),
	exclude: () => editPatterns('exclude', 'Hide Everywhere'),
};

const isRow = (value: unknown): value is SettingRow => typeof value === 'string' && Object.hasOwn(EDITORS, value);

/** The argument comes from a tree row or a command link, so it is checked. */
export const editSetting = async (row: unknown): Promise<void> => {
	if (isRow(row)) {
		await EDITORS[row]();
	}
};
