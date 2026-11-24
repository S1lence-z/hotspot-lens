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
	});
};

export const affects = (event: vscode.ConfigurationChangeEvent, ...keys: (keyof Settings)[]): boolean =>
	keys.some((key) => event.affectsConfiguration(`${SECTION}.${key}`));
