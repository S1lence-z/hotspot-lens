import * as vscode from 'vscode';
import { LAYOUT_LABELS, patternsLabel, periodLabel, plural, SORT_LABELS } from '../settings';
import type { SettingRow, Settings } from '../settings';

const ROWS: readonly SettingRow[] = ['period', 'sort', 'layout', 'missed', 'excludeFromHotspots', 'exclude'];

const LABELS: Record<SettingRow, string> = {
	period: 'History',
	sort: 'Sort hotspots by',
	layout: 'Show files as',
	missed: 'Missed companions from',
	excludeFromHotspots: 'Hide from Hotspots',
	exclude: 'Hide everywhere',
};

const ICONS: Record<SettingRow, string> = {
	period: 'history',
	sort: 'list-ordered',
	layout: 'list-tree',
	missed: 'question',
	excludeFromHotspots: 'eye-closed',
	exclude: 'exclude',
};

const VALUES: Record<SettingRow, (settings: Settings) => string> = {
	period: ({ days }) => periodLabel(days),
	sort: ({ sortBy }) => SORT_LABELS[sortBy],
	layout: ({ viewAs }) => LAYOUT_LABELS[viewAs],
	missed: ({ missedMinPercent, missedMinCommits }) =>
		`${missedMinPercent} %, ${plural(missedMinCommits, 'commit')}`,
	excludeFromHotspots: ({ excludeFromHotspots }) => patternsLabel(excludeFromHotspots),
	exclude: ({ exclude }) => patternsLabel(exclude),
};

export class SettingsView implements vscode.TreeDataProvider<SettingRow>, vscode.Disposable {
	private readonly changed = new vscode.EventEmitter<void>();
	readonly onDidChangeTreeData = this.changed.event;
	private readonly tree: vscode.TreeView<SettingRow>;

	constructor(viewId: string, private settings: Settings) {
		this.tree = vscode.window.createTreeView(viewId, { treeDataProvider: this });
	}

	configure(settings: Settings): void {
		this.settings = settings;
		this.changed.fire();
	}

	getChildren(parent?: SettingRow): SettingRow[] {
		return parent ? [] : [...ROWS];
	}

	getTreeItem(row: SettingRow): vscode.TreeItem {
		const item = new vscode.TreeItem(LABELS[row]);
		item.description = VALUES[row](this.settings);
		item.iconPath = new vscode.ThemeIcon(ICONS[row]);
		item.command = { command: 'hotspotLens.editSetting', title: 'Edit', arguments: [row] };
		return item;
	}

	dispose(): void {
		this.tree.dispose();
		this.changed.dispose();
	}
}
