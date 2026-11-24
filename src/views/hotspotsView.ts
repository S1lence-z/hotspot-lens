import * as vscode from 'vscode';
import { hotspots, matcher } from '../analysis';
import type { Analysis, Hotspot } from '../analysis';
import { plural, SORT_LABELS } from '../settings';
import type { Settings } from '../settings';
import { fileItem } from './fileItem';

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

	getTreeItem({ path, commits, changedLines, lines }: Hotspot): vscode.TreeItem {
		const stats = [
			plural(commits, 'change'),
			`${plural(changedLines, 'line')} changed`,
			plural(lines, 'line'),
		].join(' · ');
		return fileItem(this.analysis?.root ?? '', path, stats);
	}

	dispose(): void {
		this.tree.dispose();
		this.changed.dispose();
	}

	private refresh(): void {
		const { analysis, settings } = this;
		this.items = analysis
			? hotspots(analysis, {
				sortBy: settings.sortBy,
				hidden: matcher(settings.excludeFromHotspots),
				limit: LIMIT,
			})
			: [];
		this.tree.description = `by ${SORT_LABELS[settings.sortBy].toLowerCase()}`;
		this.tree.message = analysis && this.items.length === 0
			? 'Every analyzed file is hidden by the "Hide from Hotspots" patterns.'
			: undefined;
		this.changed.fire();
	}
}
