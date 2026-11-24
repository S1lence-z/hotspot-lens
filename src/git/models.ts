export interface FileChange {
	path: string;
	binary: boolean;
	/** Added plus deleted; 0 for binaries. */
	changedLines: number;
}

export interface Commit {
	files: FileChange[];
}
