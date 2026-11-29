export interface FileNode<T> {
	kind: 'file';
	item: T;
}

export interface FolderNode<T> {
	kind: 'folder';
	/** Repo-relative. */
	path: string;
	/** Several names joined by `/` when a chain of folders holds nothing else. */
	label: string;
	children: TreeNode<T>[];
}

export type TreeNode<T> = FileNode<T> | FolderNode<T>;

interface Draft<T> {
	folders: Map<string, Draft<T>>;
	files: T[];
}

const toNodes = <T>({ folders, files }: Draft<T>, parent: string): TreeNode<T>[] => [
	...[...folders].map(([name, child]) => toFolder(child, name, parent)),
	...files.map((item): FileNode<T> => ({ kind: 'file', item })),
];

const toFolder = <T>(draft: Draft<T>, label: string, parent: string): FolderNode<T> => {
	const [only] = [...draft.folders];
	if (only && draft.folders.size === 1 && draft.files.length === 0) {
		return toFolder(only[1], `${label}/${only[0]}`, parent);
	}
	const path = parent ? `${parent}/${label}` : label;
	return { kind: 'folder', path, label, children: toNodes(draft, path) };
};

/** Groups items under their folders. Folders come first; both keep the order of `items`. */
export const buildTree = <T extends { path: string }>(items: readonly T[]): TreeNode<T>[] => {
	const root: Draft<T> = { folders: new Map(), files: [] };
	for (const item of items) {
		let at = root;
		for (const name of item.path.split('/').slice(0, -1)) {
			let next = at.folders.get(name);
			if (!next) {
				next = { folders: new Map(), files: [] };
				at.folders.set(name, next);
			}
			at = next;
		}
		at.files.push(item);
	}
	return toNodes(root, '');
};
