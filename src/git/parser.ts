import type { Commit } from './models';

/** Cannot start a numstat entry, which begins with a digit or `-`. */
export const COMMIT_MARKER = '@commit';

const NUMSTAT = /^(\d+|-)\t(\d+|-)\t(.+)$/s;

/** Parses `git log --numstat -z --format=tformat:<COMMIT_MARKER>`. */
export const parseLog = (output: string): Commit[] => {
	const commits: Commit[] = [];
	for (const token of output.split('\0')) {
		let entry = token.trimStart();
		if (entry.startsWith(COMMIT_MARKER)) {
			commits.push({ files: [] });
			// git may put the first numstat entry in the same NUL-separated token.
			entry = entry.slice(COMMIT_MARKER.length).trimStart();
		}
		const [, added, deleted, path] = NUMSTAT.exec(entry) ?? [];
		if (path !== undefined) {
			const binary = added === '-';
			commits.at(-1)?.files.push({ path, binary, changedLines: binary ? 0 : Number(added) + Number(deleted) });
		}
	}
	return commits;
};
