import * as vscode from 'vscode';
import { hotspots, matcher } from '../analysis';
import type { Analysis, Hotspot, TreeNode } from '../analysis';
import { plural, SORT_LABELS } from '../settings';
import type { Settings } from '../settings';
import { childNodes, fileItem, folderItem, toNodes } from './fileItem';

const LIMIT = 20;

export class HotspotsView implements vscode.TreeDataProvider<TreeNode<Hotspot>>, vscode.Disposable {
	private readonly changed = new vscode.EventEmitter<void>();
	readonly onDidChangeTreeData = this.changed.event;
	private readonly tree: vscode.TreeView<TreeNode<Hotspot>>;
	private analysis: Analysis | undefined;
	private nodes: TreeNode<Hotspot>[] = [];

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

	getChildren(parent?: TreeNode<Hotspot>): TreeNode<Hotspot>[] {
		return childNodes(this.nodes, parent);
	}

	getTreeItem(node: TreeNode<Hotspot>): vscode.TreeItem {
		const root = this.analysis?.root ?? '';
		if (node.kind === 'folder') {
			return folderItem(root, node);
		}
		const { path, commits, changedLines, lines } = node.item;
		const stats = [
			plural(commits, 'change'),
			`${plural(changedLines, 'line')} changed`,
			plural(lines, 'line'),
		].join(' · ');
		return fileItem(root, path, stats, this.settings.viewAs);
	}

	dispose(): void {
		this.tree.dispose();
		this.changed.dispose();
	}

	private refresh(): void {
		const { analysis, settings } = this;
		const items = analysis
			? hotspots(analysis, {
				sortBy: settings.sortBy,
				hidden: matcher(settings.excludeFromHotspots),
				limit: LIMIT,
			})
			: [];
		this.nodes = toNodes(items, settings.viewAs);
		this.tree.description = `by ${SORT_LABELS[settings.sortBy].toLowerCase()}`;
		this.tree.message = analysis && items.length === 0
			? 'Every analyzed file is hidden by the "Hide from Hotspots" patterns.'
			: undefined;
		this.changed.fire();
	}
}
