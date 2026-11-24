import * as vscode from 'vscode';
import { hotspots, matcher } from '../analysis';
import type { Analysis, Hotspot } from '../analysis';
import type { Settings } from '../settings';
import { fileItem, plural } from './fileItem';

const LIMIT = 20;

export class HotspotsView implements vscode.TreeDataProvider<Hotspot>, vscode.Disposable {
	private readonly changed = new vscode.EventEmitter<void>();
	readonly onDidChangeTreeData = this.changed.event;
	private readonly tree: vscode.TreeView<Hotspot>;
	private analysis: Analysis | undefined;
	private items: Hotspot[] = [];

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

	getChildren(parent?: Hotspot): Hotspot[] {
		return parent ? [] : this.items;
	}

	getTreeItem({ path, commits, lines }: Hotspot): vscode.TreeItem {
		return fileItem(this.analysis?.root ?? '', path, `${plural(commits, 'change')} · ${plural(lines, 'line')}`);
	}

	dispose(): void {
		this.tree.dispose();
		this.changed.dispose();
	}

	private refresh(): void {
		const { analysis, settings } = this;
		this.items = analysis
			? hotspots(analysis, { hidden: matcher(settings.excludeFromHotspots), limit: LIMIT })
			: [];
		this.tree.message = analysis && this.items.length === 0
			? 'Every analyzed file is hidden by the "Hide from Hotspots" patterns.'
			: undefined;
		this.changed.fire();
	}
}
