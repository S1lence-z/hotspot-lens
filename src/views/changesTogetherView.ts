import { realpathSync } from 'node:fs';
import { basename, relative, sep } from 'node:path';
import * as vscode from 'vscode';
import { changesTogether } from '../analysis';
import type { CoChange } from '../analysis';
import type { Analysis } from '../analyze';
import { fileItem } from './fileItem';

const LIMIT = 5;

/** Repo-relative path in git's notation. git reports the root with symlinks resolved. */
const repoPath = (root: string, file: string): string => {
	try {
		return relative(root, realpathSync(file)).split(sep).join('/');
	} catch {
		return '';
	}
};

export class ChangesTogetherView implements vscode.TreeDataProvider<CoChange>, vscode.Disposable {
	private readonly changed = new vscode.EventEmitter<void>();
	readonly onDidChangeTreeData = this.changed.event;
	private readonly tree: vscode.TreeView<CoChange>;
	private analysis: Analysis | undefined;
	private file: string | undefined;
	private items: CoChange[] = [];

	constructor(viewId: string) {
		this.tree = vscode.window.createTreeView(viewId, { treeDataProvider: this });
	}

	update(analysis: Analysis | undefined): void {
		this.analysis = analysis;
		this.refresh();
	}

	setActiveFile(uri: vscode.Uri | undefined): void {
		// Output panels and the like are editors too; they keep the last file shown.
		if (uri && uri.scheme !== 'file') {
			return;
		}
		this.file = uri?.fsPath;
		this.refresh();
	}

	getChildren(parent?: CoChange): CoChange[] {
		return parent ? [] : this.items;
	}

	getTreeItem({ path, shared, percent }: CoChange): vscode.TreeItem {
		return fileItem(this.analysis?.root ?? '', path, `${shared}× (${percent} %)`);
	}

	dispose(): void {
		this.tree.dispose();
		this.changed.dispose();
	}

	private refresh(): void {
		const { analysis, file } = this;
		const path = analysis && file ? repoPath(analysis.root, file) : '';
		this.items = analysis ? changesTogether(analysis.index, path, LIMIT) : [];
		this.tree.description = file && basename(file);
		this.tree.message = analysis && this.emptyMessage(analysis, path);
		this.changed.fire();
	}

	private emptyMessage(analysis: Analysis, path: string): string | undefined {
		if (this.items.length > 0) {
			return undefined;
		}
		if (!this.file) {
			return 'Open a file to see what usually changes with it.';
		}
		return analysis.index.has(path)
			? 'No file changed together with this one at least twice.'
			: 'This file has no analyzed history.';
	}
}
