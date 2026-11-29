import { basename } from 'node:path';
import * as vscode from 'vscode';
import { missedCompanions } from '../analysis';
import type { Analysis, MissedCompanion, TreeNode } from '../analysis';
import { parseStatus, readStatus } from '../git';
import type { Settings } from '../settings';
import { childNodes, fileItem, folderItem, toNodes } from './fileItem';

const LIMIT = 10;
const RELOAD_DELAY_MS = 500;

export class MissedCompanionsView implements vscode.TreeDataProvider<TreeNode<MissedCompanion>>, vscode.Disposable {
	private readonly changed = new vscode.EventEmitter<void>();
	readonly onDidChangeTreeData = this.changed.event;
	private readonly tree: vscode.TreeView<TreeNode<MissedCompanion>>;
	private analysis: Analysis | undefined;
	private edited: ReadonlySet<string> | undefined;
	private failed = false;
	private items: MissedCompanion[] = [];
	private nodes: TreeNode<MissedCompanion>[] = [];
	private timer: NodeJS.Timeout | undefined;
	private latestLoad = 0;
	/** A reload was skipped while the panel was hidden. */
	private stale = false;
	private readonly visibility: vscode.Disposable;

	constructor(
		viewId: string,
		private settings: Settings,
		private readonly onError: (error: unknown) => void,
	) {
		this.tree = vscode.window.createTreeView(viewId, { treeDataProvider: this });
		this.visibility = this.tree.onDidChangeVisibility(({ visible }) => {
			if (visible && this.stale) {
				void this.reload();
			}
		});
	}

	async update(analysis: Analysis | undefined): Promise<void> {
		this.analysis = analysis;
		await this.reload();
	}

	configure(settings: Settings): void {
		this.settings = settings;
		this.refresh();
	}

	/** Re-reads the edited files, once for a burst of calls. */
	scheduleReload(): void {
		clearTimeout(this.timer);
		this.timer = setTimeout(() => void this.reload(), RELOAD_DELAY_MS);
	}

	getChildren(parent?: TreeNode<MissedCompanion>): TreeNode<MissedCompanion>[] {
		return childNodes(this.nodes, parent);
	}

	getTreeItem(node: TreeNode<MissedCompanion>): vscode.TreeItem {
		const root = this.analysis?.root ?? '';
		if (node.kind === 'folder') {
			return folderItem(root, node);
		}
		const { path, percent, because, others } = node.item;
		const more = others > 0 ? ` (+${others})` : '';
		return fileItem(root, path, `${percent} % · with ${basename(because)}${more}`, this.settings.viewAs);
	}

	dispose(): void {
		clearTimeout(this.timer);
		this.latestLoad++;
		this.visibility.dispose();
		this.tree.dispose();
		this.changed.dispose();
	}

	private async reload(): Promise<void> {
		clearTimeout(this.timer);
		// git status is not worth running for a panel nobody sees.
		this.stale = !this.tree.visible;
		if (this.stale) {
			this.refresh();
			return;
		}
		const id = ++this.latestLoad;
		let edited: ReadonlySet<string> | undefined;
		let failed = false;
		if (this.analysis) {
			try {
				edited = parseStatus(await readStatus(this.analysis.root));
			} catch (error) {
				failed = true;
				this.onError(error);
			}
		}
		// A newer load supersedes this one.
		if (id === this.latestLoad) {
			this.edited = edited;
			this.failed = failed;
			this.refresh();
		}
	}

	private refresh(): void {
		const { analysis, edited, settings } = this;
		this.items = analysis && edited
			? missedCompanions(analysis.index, edited, {
				minPercent: settings.missedMinPercent,
				minCommits: settings.missedMinCommits,
				limit: LIMIT,
			})
			: [];
		this.nodes = toNodes(this.items, settings.viewAs);
		this.tree.message = analysis && this.emptyMessage();
		this.changed.fire();
	}

	private emptyMessage(): string | undefined {
		if (this.failed) {
			return 'Could not read the edited files. See the Hotspot Lens output channel.';
		}
		if (this.items.length > 0 || !this.edited) {
			return undefined;
		}
		return this.edited.size === 0
			? 'No edited files.'
			: 'Nothing missed for the files you have edited.';
	}
}
