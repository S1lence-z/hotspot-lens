import * as vscode from 'vscode';
import { analyze } from './analysis';
import type { Analysis } from './analysis';
import { GitError } from './git';
import type { GitErrorKind } from './git';
import { ChangesTogetherView, HotspotsView } from './views';

/** Matched by the `viewsWelcome` conditions in package.json. */
type State = 'loading' | 'ready' | 'noFolder' | 'noHistory' | GitErrorKind;

const HOTSPOTS_VIEW = 'hotspotLens.hotspots';
const CHANGES_TOGETHER_VIEW = 'hotspotLens.changesTogether';
const DEFAULT_MONTHS = 6;

const configuredMonths = (): number => {
	// settings.json can hold any value, whatever the schema says.
	const months = vscode.workspace.getConfiguration('hotspotLens').get<unknown>('months');
	return typeof months === 'number' && Number.isFinite(months) ? Math.max(1, Math.floor(months)) : DEFAULT_MONTHS;
};

export const activate = async (context: vscode.ExtensionContext): Promise<void> => {
	const log = vscode.window.createOutputChannel('Hotspot Lens', { log: true });
	const hotspots = new HotspotsView();
	const changesTogether = new ChangesTogetherView(CHANGES_TOGETHER_VIEW);
	let latestRun = 0;

	const show = async (state: State, analysis?: Analysis): Promise<void> => {
		hotspots.update(analysis);
		changesTogether.update(analysis);
		await vscode.commands.executeCommand('setContext', 'hotspotLens.state', state);
	};

	const run = async (): Promise<void> => {
		const id = ++latestRun;
		const folder = vscode.workspace.workspaceFolders?.[0];
		if (!folder) {
			await show('noFolder');
			return;
		}
		let state: State;
		let analysis: Analysis | undefined;
		try {
			analysis = await analyze(folder.uri.fsPath, configuredMonths());
			state = analysis.index.size > 0 ? 'ready' : 'noHistory';
		} catch (error) {
			state = error instanceof GitError ? error.kind : 'failed';
			log.error(error instanceof Error ? error : String(error));
		}
		// A newer run supersedes this one.
		if (id === latestRun) {
			await show(state, state === 'ready' ? analysis : undefined);
		}
	};

	const runWithProgress = async (): Promise<void> => {
		await vscode.window.withProgress({ location: { viewId: HOTSPOTS_VIEW } }, run);
	};

	context.subscriptions.push(
		log,
		changesTogether,
		vscode.window.registerTreeDataProvider(HOTSPOTS_VIEW, hotspots),
		vscode.commands.registerCommand('hotspotLens.analyze', runWithProgress),
		vscode.window.onDidChangeActiveTextEditor((editor) => changesTogether.setActiveFile(editor?.document.uri)),
		vscode.workspace.onDidChangeConfiguration((event) => {
			if (event.affectsConfiguration('hotspotLens.months')) {
				void runWithProgress();
			}
		}),
	);

	changesTogether.setActiveFile(vscode.window.activeTextEditor?.document.uri);
	await show('loading');
	// Not awaited: activation must not wait for the analysis.
	void runWithProgress();
};
