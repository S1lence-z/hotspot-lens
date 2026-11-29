import * as vscode from 'vscode';
import { analyze } from './analysis';
import type { Analysis } from './analysis';
import { findGitDirs, GitError } from './git';
import type { GitDirs, GitErrorKind } from './git';
import { affects, editSetting, editSort, readSettings, SECTION, setLayout } from './settings';
import { ABOUT, ChangesTogetherView, FolderHotspotsView, HotspotsView, MissedCompanionsView, SettingsView, showAbout } from './views';

/** Matched by the `viewsWelcome` conditions in package.json. */
type State = 'loading' | 'ready' | 'noFolder' | 'noHistory' | GitErrorKind;

const HOTSPOTS_VIEW = 'hotspotLens.hotspots';
const FOLDER_HOTSPOTS_VIEW = 'hotspotLens.folderHotspots';
const CHANGES_TOGETHER_VIEW = 'hotspotLens.changesTogether';
const MISSED_COMPANIONS_VIEW = 'hotspotLens.missedCompanions';
const SETTINGS_VIEW = 'hotspotLens.settings';

/** A commit can move HEAD several times; analyze once they settle. */
const ANALYZE_DELAY_MS = 1000;

const watchFiles = (base: string, pattern: string, listener: () => void): vscode.Disposable => {
	const watcher = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(vscode.Uri.file(base), pattern));
	watcher.onDidCreate(listener);
	watcher.onDidChange(listener);
	watcher.onDidDelete(listener);
	return watcher;
};

/** `onIndex` for staging, stashing and the like; `onHead` for commits, checkouts and resets. */
const watchRepo = ({ gitDir, commonDir }: GitDirs, onIndex: () => void, onHead: () => void): vscode.Disposable =>
	vscode.Disposable.from(
		watchFiles(gitDir, 'index', onIndex),
		watchFiles(gitDir, 'HEAD', onHead),
		watchFiles(commonDir, '{refs/heads/**,packed-refs}', onHead),
	);

export const activate = async (context: vscode.ExtensionContext): Promise<void> => {
	const log = vscode.window.createOutputChannel('Hotspot Lens', { log: true });
	const hotspots = new HotspotsView(HOTSPOTS_VIEW, readSettings());
	const folderHotspots = new FolderHotspotsView(FOLDER_HOTSPOTS_VIEW, readSettings());
	const logError = (error: unknown): void => log.error(error instanceof Error ? error : String(error));
	const changesTogether = new ChangesTogetherView(CHANGES_TOGETHER_VIEW, readSettings());
	const missedCompanions = new MissedCompanionsView(MISSED_COMPANIONS_VIEW, readSettings(), logError);
	const settingsView = new SettingsView(SETTINGS_VIEW, readSettings());
	let latestRun = 0;
	let analyzeTimer: NodeJS.Timeout | undefined;
	let watched: { root: string; watcher?: vscode.Disposable } | undefined;

	const show = async (state: State, analysis?: Analysis): Promise<void> => {
		hotspots.update(analysis);
		folderHotspots.update(analysis);
		changesTogether.update(analysis);
		await vscode.commands.executeCommand('setContext', 'hotspotLens.state', state);
		await missedCompanions.update(analysis);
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
			analysis = await analyze(folder.uri.fsPath, readSettings());
			state = analysis.index.size > 0 ? 'ready' : 'noHistory';
		} catch (error) {
			state = error instanceof GitError ? error.kind : 'failed';
			logError(error);
		}
		// A newer run supersedes this one.
		if (id === latestRun) {
			await show(state, state === 'ready' ? analysis : undefined);
			if (analysis) {
				await watch(analysis.root);
			}
		}
	};

	const runWithProgress = async (): Promise<void> => {
		await vscode.window.withProgress({ location: { viewId: HOTSPOTS_VIEW } }, run);
	};

	const scheduleRun = (): void => {
		clearTimeout(analyzeTimer);
		analyzeTimer = setTimeout(() => void runWithProgress(), ANALYZE_DELAY_MS);
	};

	/** Follows git commands run in the terminal or the Source Control panel, which save no file. */
	const watch = async (root: string): Promise<void> => {
		if (watched?.root === root) {
			return;
		}
		watched?.watcher?.dispose();
		const entry: { root: string; watcher?: vscode.Disposable } = { root };
		watched = entry;
		try {
			const dirs = await findGitDirs(root);
			// Another root may have been analyzed meanwhile.
			if (watched === entry) {
				entry.watcher = watchRepo(dirs, () => missedCompanions.scheduleReload(), scheduleRun);
			}
		} catch (error) {
			logError(error);
		}
	};

	context.subscriptions.push(
		log,
		hotspots,
		folderHotspots,
		changesTogether,
		missedCompanions,
		settingsView,
		{
			dispose: () => {
				clearTimeout(analyzeTimer);
				watched?.watcher?.dispose();
			},
		},
		vscode.commands.registerCommand('hotspotLens.analyze', runWithProgress),
		vscode.commands.registerCommand('hotspotLens.sortHotspots', editSort),
		...ABOUT.map((about) => vscode.commands.registerCommand(about.command, () => showAbout(about))),
		vscode.commands.registerCommand('hotspotLens.viewAsTree', () => setLayout('tree')),
		vscode.commands.registerCommand('hotspotLens.viewAsList', () => setLayout('list')),
		vscode.commands.registerCommand('hotspotLens.editSetting', editSetting),
		vscode.window.onDidChangeActiveTextEditor((editor) => changesTogether.setActiveFile(editor?.document.uri)),
		vscode.workspace.onDidSaveTextDocument(() => missedCompanions.scheduleReload()),
		vscode.window.onDidChangeWindowState(({ focused }) => {
			if (focused) {
				missedCompanions.scheduleReload();
			}
		}),
		vscode.workspace.onDidChangeConfiguration((event) => {
			if (event.affectsConfiguration(SECTION)) {
				settingsView.configure(readSettings());
			}
			if (affects(event, 'days', 'exclude')) {
				void runWithProgress();
			}
			if (affects(event, 'excludeFromHotspots', 'sortBy', 'viewAs')) {
				hotspots.configure(readSettings());
			}
			if (affects(event, 'excludeFromHotspots', 'sortBy')) {
				folderHotspots.configure(readSettings());
			}
			if (affects(event, 'viewAs')) {
				changesTogether.configure(readSettings());
			}
			if (affects(event, 'missedMinPercent', 'missedMinCommits', 'viewAs')) {
				missedCompanions.configure(readSettings());
			}
		}),
	);

	changesTogether.setActiveFile(vscode.window.activeTextEditor?.document.uri);
	await show('loading');
	// Not awaited: activation must not wait for the analysis.
	void runWithProgress();
};
