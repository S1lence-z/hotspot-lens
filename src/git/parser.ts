import type { Commit } from './models';

/** Cannot start a numstat entry, which begins with a digit or `-`. */
export const COMMIT_MARKER = '@commit';

/** For `git log --format`. git rejects a format without the prefix. */
export const LOG_FORMAT = `tformat:${COMMIT_MARKER} %ct`;

const HEADER = new RegExp(`^${COMMIT_MARKER} (\\d+)`);

const NUMSTAT = /^(\d+|-)\t(\d+|-)\t(.+)$/s;

/** Parses `git log --numstat -z --format=<LOG_FORMAT>`. */
export const parseLog = (output: string): Commit[] => {
	const commits: Commit[] = [];
	for (const token of output.split('\0')) {
		let entry = token.trimStart();
		if (entry.startsWith(COMMIT_MARKER)) {
			const [header = COMMIT_MARKER, time = '0'] = HEADER.exec(entry) ?? [];
			commits.push({ time: Number(time), files: [] });
			// git may put the first numstat entry in the same NUL-separated token.
			entry = entry.slice(header.length).trimStart();
		}
		const [, added, deleted, path] = NUMSTAT.exec(entry) ?? [];
		if (path !== undefined) {
			const binary = added === '-';
			commits.at(-1)?.files.push({ path, binary, changedLines: binary ? 0 : Number(added) + Number(deleted) });
		}
	}
	return commits;
};
