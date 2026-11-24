import * as vscode from 'vscode';
import type { Hotspot } from '../analysis';
import type { Analysis } from '../analyze';
import { fileItem, plural } from './fileItem';

export class HotspotsView implements vscode.TreeDataProvider<Hotspot> {
	private readonly changed = new vscode.EventEmitter<void>();
	readonly onDidChangeTreeData = this.changed.event;
	private analysis: Analysis | undefined;

	update(analysis: Analysis | undefined): void {
		this.analysis = analysis;
		this.changed.fire();
	}

	getChildren(parent?: Hotspot): Hotspot[] {
		return parent ? [] : (this.analysis?.hotspots ?? []);
	}

	getTreeItem({ path, commits, lines }: Hotspot): vscode.TreeItem {
		return fileItem(this.analysis?.root ?? '', path, `${plural(commits, 'change')} · ${plural(lines, 'line')}`);
	}
}
