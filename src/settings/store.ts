import * as vscode from 'vscode';
import type { Settings } from './models';
import { sanitize } from './sanitize';

export const SECTION = 'hotspotLens';

export const readSettings = (): Settings => {
	const config = vscode.workspace.getConfiguration(SECTION);
	return sanitize({
		days: config.get<unknown>('days'),
		exclude: config.get<unknown>('exclude'),
		excludeFromHotspots: config.get<unknown>('excludeFromHotspots'),
		sortBy: config.get<unknown>('sortBy'),
		viewAs: config.get<unknown>('viewAs'),
		missedMinPercent: config.get<unknown>('missedMinPercent'),
		missedMinCommits: config.get<unknown>('missedMinCommits'),
	});
};

export const affects = (event: vscode.ConfigurationChangeEvent, ...keys: (keyof Settings)[]): boolean =>
	keys.some((key) => event.affectsConfiguration(`${SECTION}.${key}`));

/** Saves where the value is already set: in the workspace, or else in the user settings. */
export const writeSetting = async <K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> => {
	const config = vscode.workspace.getConfiguration(SECTION);
	const inWorkspace = config.inspect(key)?.workspaceValue !== undefined;
	await config.update(
		key,
		value,
		inWorkspace ? vscode.ConfigurationTarget.Workspace : vscode.ConfigurationTarget.Global,
	);
};
