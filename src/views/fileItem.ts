import { basename, dirname, join } from 'node:path';
import * as vscode from 'vscode';
import { buildTree } from '../analysis';
import type { FolderNode, TreeNode } from '../analysis';
import type { Layout } from '../settings';

export const toNodes = <T extends { path: string }>(items: readonly T[], layout: Layout): TreeNode<T>[] =>
	layout === 'tree' ? buildTree(items) : items.map((item) => ({ kind: 'file', item }));

export const childNodes = <T>(roots: TreeNode<T>[], parent: TreeNode<T> | undefined): TreeNode<T>[] => {
	if (!parent) {
		return roots;
	}
	return parent.kind === 'folder' ? parent.children : [];
};

export const folderItem = <T>(root: string, { path, label }: FolderNode<T>): vscode.TreeItem => {
	const item = new vscode.TreeItem(label, vscode.TreeItemCollapsibleState.Expanded);
	item.resourceUri = vscode.Uri.file(join(root, path));
	item.iconPath = vscode.ThemeIcon.Folder;
	item.tooltip = path;
	return item;
};

/** A tree row for a repo file; clicking it opens the file. A list row names the folder, a tree row sits in it. */
export const fileItem = (root: string, path: string, stats: string, layout: Layout): vscode.TreeItem => {
	const uri = vscode.Uri.file(join(root, path));
	const folder = dirname(path);
	const item = new vscode.TreeItem(basename(path));
	item.resourceUri = uri;
	item.iconPath = vscode.ThemeIcon.File;
	item.description = layout === 'tree' || folder === '.' ? stats : `${stats} · ${folder}`;
	item.tooltip = `${path}\n${stats}`;
	item.command = { command: 'vscode.open', title: 'Open File', arguments: [uri] };
	return item;
};
