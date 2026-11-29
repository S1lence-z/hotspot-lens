import * as assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { findGitDirs } from '../../../git';

suite('findGitDirs', () => {
	let temp = '';

	const git = (folder: string, ...args: string[]): void => {
		execFileSync('git', ['-C', folder, '-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args]);
	};

	setup(async () => {
		// git reports paths with symlinks resolved, such as macOS's /private/var.
		temp = await realpath(await mkdtemp(join(tmpdir(), 'hotspot-lens-')));
	});

	teardown(() => rm(temp, { recursive: true, force: true }));

	test('both are the .git folder of a plain repository', async () => {
		const repo = join(temp, 'repo');
		git(temp, 'init', '-q', repo);
		const { gitDir, commonDir } = await findGitDirs(repo);
		assert.equal(resolve(gitDir), join(repo, '.git'));
		assert.equal(resolve(commonDir), join(repo, '.git'));
	});

	test('a linked worktree has its own git dir but shares the common dir', async () => {
		const repo = join(temp, 'repo');
		const worktree = join(temp, 'worktree');
		git(temp, 'init', '-q', repo);
		git(repo, 'commit', '-q', '--allow-empty', '-m', 'first');
		git(repo, 'worktree', 'add', '-q', worktree);
		const { gitDir, commonDir } = await findGitDirs(worktree);
		assert.equal(resolve(gitDir), join(repo, '.git', 'worktrees', 'worktree'));
		assert.equal(resolve(commonDir), join(repo, '.git'));
	});
});
