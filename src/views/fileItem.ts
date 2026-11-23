import { basename, dirname, join } from 'node:path';
import * as vscode from 'vscode';

/** A tree row for a repo file; clicking it opens the file. */
export const fileItem = (root: string, path: string, stats: string): vscode.TreeItem => {
	const uri = vscode.Uri.file(join(root, path));
	const folder = dirname(path);
	const item = new vscode.TreeItem(basename(path));
	item.resourceUri = uri;
	item.iconPath = vscode.ThemeIcon.File;
	item.description = folder === '.' ? stats : `${stats} · ${folder}`;
	item.tooltip = `${path}\n${stats}`;
	item.command = { command: 'vscode.open', title: 'Open File', arguments: [uri] };
	return item;
};

export const plural = (count: number, noun: string): string => `${count} ${noun}${count === 1 ? '' : 's'}`;
