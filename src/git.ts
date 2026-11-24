import { execFile } from 'node:child_process';
import { COMMIT_MARKER } from './parse';

export type GitErrorKind = 'noGit' | 'noRepo' | 'failed';

export class GitError extends Error {
	constructor(readonly kind: GitErrorKind, message: string) {
		super(message);
		this.name = 'GitError';
	}
}

const runGit = (folder: string, args: readonly string[]): Promise<string> =>
	new Promise((resolve, reject) => {
		execFile(
			'git',
			['-C', folder, ...args],
			// LC_ALL=C: errors are recognised by their English text.
			{ maxBuffer: Infinity, env: { ...process.env, LC_ALL: 'C' } },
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

export const readLog = async (root: string, months: number): Promise<string> => {
	try {
		return await runGit(root, [
			'-c', 'log.showSignature=false',
			'log',
			`--since=${months} months ago`,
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
