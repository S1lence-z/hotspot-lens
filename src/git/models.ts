export interface FileChange {
	path: string;
	binary: boolean;
	/** Added plus deleted; 0 for binaries. */
	changedLines: number;
}

export interface Commit {
	/** Committer date in Unix seconds, the date `--since` filters by. */
	time: number;
	files: FileChange[];
}
