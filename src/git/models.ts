export interface FileChange {
	path: string;
	binary: boolean;
}

export interface Commit {
	files: FileChange[];
}
