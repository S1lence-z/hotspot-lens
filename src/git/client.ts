import { execFile } from 'node:child_process';
import { GitError } from './errors';
import { COMMIT_MARKER } from './parser';

const runGit = (folder: string, args: readonly string[]): Promise<string> =>
	new Promise((resolve, reject) => {
		execFile(
			'git',
			['-C', folder, ...args],
			// LC_ALL=C: errors are recognised by their English text.
			// GIT_OPTIONAL_LOCKS=0: a background status must not block the user's own git.
			{ maxBuffer: Infinity, env: { ...process.env, LC_ALL: 'C', GIT_OPTIONAL_LOCKS: '0' } },
			(error, stdout, stderr) => {
				if (!error) {
					resolve(stdout);
				} else if (error.code === 'ENOENT') {
					reject(new GitError('noGit', error.message));
				} else if (/not a git repository|must be run in a work tree/.test(stderr)) {
					reject(new GitError('noRepo', stderr.trim()));
				} else {
					reject(new GitError('failed', stderr.trim() || error.message));
				}
			},
		);
	});

export const findRepoRoot = async (folder: string): Promise<string> =>
	(await runGit(folder, ['rev-parse', '--show-toplevel'])).replace(/\r?\n$/, '');

export const readStatus = (root: string): Promise<string> =>
	runGit(root, ['status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all']);

export const readLog = async (root: string, days: number): Promise<string> => {
	try {
		return await runGit(root, [
			'-c', 'log.showSignature=false',
			'log',
			`--since=${days} days ago`,
			'--no-renames',
			'--no-merges',
			'--no-ext-diff',
			'--no-color',
			'--numstat',
			'-z',
			// git rejects a format without % placeholders unless it is prefixed.
			`--format=tformat:${COMMIT_MARKER}`,
		]);
	} catch (error) {
		if (error instanceof GitError && error.message.includes('does not have any commits yet')) {
			return '';
		}
		throw error;
	}
};
