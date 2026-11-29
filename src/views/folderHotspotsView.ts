import { join } from 'node:path';
import * as vscode from 'vscode';
import { folderHotspots, folderOf, hotspots, matcher } from '../analysis';
import type { Analysis, FolderHotspot, Hotspot, HotspotOptions } from '../analysis';
import { plural, SORT_LABELS } from '../settings';
import type { Settings } from '../settings';
import { fileItem } from './fileItem';
import { hotspotStats } from './hotspotStats';

const LIMIT = 20;

const ABOUT = [
	'Ranks folders by the total of all the files directly in them, not only those in the top 20 of Hotspots. '
		+ 'A folder can come first here even if none of its files is a hotspot on its own.',
	'Subfolders are ranked separately. A commit that touches several files in a folder counts once. '
		+ 'The sort order and the "Hide from Hotspots" patterns are the same as in Hotspots.',
].join('\n\n');

export const aboutFolderHotspots = async (): Promise<void> => {
	await vscode.window.showInformationMessage('Folder Hotspots', { modal: true, detail: ABOUT });
};

type Row = { kind: 'folder'; item: FolderHotspot } | { kind: 'file'; item: Hotspot };

/** Folders ranked like Hotspots; a folder opens to its own files. */
export class FolderHotspotsView implements vscode.TreeDataProvider<Row>, vscode.Disposable {
	private readonly changed = new vscode.EventEmitter<void>();
	readonly onDidChangeTreeData = this.changed.event;
	private readonly tree: vscode.TreeView<Row>;
	private analysis: Analysis | undefined;
	private folders: Row[] = [];

	constructor(viewId: string, private settings: Settings) {
		this.tree = vscode.window.createTreeView(viewId, { treeDataProvider: this });
	}

	update(analysis: Analysis | undefined): void {
		this.analysis = analysis;
		this.refresh();
	}

	configure(settings: Settings): void {
		this.settings = settings;
		this.refresh();
	}

	getChildren(parent?: Row): Row[] {
		if (!parent) {
			return this.folders;
		}
		const { analysis } = this;
		if (!analysis || parent.kind === 'file') {
			return [];
		}
		const { hidden, ...options } = this.options();
		const inFolder = (path: string): boolean => folderOf(path) === parent.item.path && !hidden(path);
		return hotspots(analysis, { ...options, hidden: (path) => !inFolder(path) }).map((item) => ({ kind: 'file', item }));
	}

	getTreeItem(row: Row): vscode.TreeItem {
		const root = this.analysis?.root ?? '';
		if (row.kind === 'file') {
			return fileItem(root, row.item.path, hotspotStats(row.item), 'tree');
		}
		const { path, files } = row.item;
		const item = new vscode.TreeItem(path || '(repository root)', vscode.TreeItemCollapsibleState.Collapsed);
		item.resourceUri = vscode.Uri.file(join(root, path));
		item.iconPath = vscode.ThemeIcon.Folder;
		item.description = `${plural(files, 'file')} · ${hotspotStats(row.item)}`;
		item.tooltip = `${path || '(repository root)'}\nTotals of the ${plural(files, 'file')} directly in this folder:\n${hotspotStats(row.item)}`;
		return item;
	}

	dispose(): void {
		this.tree.dispose();
		this.changed.dispose();
	}

	private options(): HotspotOptions {
		const { sortBy, excludeFromHotspots } = this.settings;
		return { sortBy, hidden: matcher(excludeFromHotspots), limit: LIMIT };
	}

	private refresh(): void {
		const { analysis, settings } = this;
		this.folders = analysis
			? folderHotspots(analysis, this.options()).map((item) => ({ kind: 'folder', item }))
			: [];
		this.tree.description = `by ${SORT_LABELS[settings.sortBy].toLowerCase()}`;
		this.tree.message = analysis && this.folders.length === 0
			? 'Every analyzed file is hidden by the "Hide from Hotspots" patterns.'
			: undefined;
		this.changed.fire();
	}
}
