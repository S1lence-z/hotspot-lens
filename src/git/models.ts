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

export interface GitDirs {
	/** Holds `HEAD` and `index`; a linked worktree has its own. */
	gitDir: string;
	/** Holds `refs`; shared by all worktrees. */
	commonDir: string;
}
