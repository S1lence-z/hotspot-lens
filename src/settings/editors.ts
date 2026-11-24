import * as vscode from 'vscode';
import { SORT_KEYS } from '../analysis';
import type { SortKey } from '../analysis';
import { readSettings, writeSetting } from './store';

export const SORT_LABELS: Record<SortKey, string> = {
	score: 'Score',
	commits: 'Changes',
	changedLines: 'Lines changed',
	lines: 'File length',
};

const SORT_DETAILS: Record<SortKey, string> = {
	score: 'changes × file length',
	commits: 'commits that touched the file',
	changedLines: 'lines added + deleted',
	lines: 'lines in the file now',
};

export const editSort = async (): Promise<void> => {
	const { sortBy } = readSettings();
	const picked = await vscode.window.showQuickPick(
		SORT_KEYS.map((key) => ({
			key,
			label: SORT_LABELS[key],
			description: SORT_DETAILS[key],
			detail: key === sortBy ? 'Current' : undefined,
		})),
		{ title: 'Sort Hotspots By' },
	);
	if (picked) {
		await writeSetting('sortBy', picked.key);
	}
};
