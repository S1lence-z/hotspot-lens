import * as assert from 'node:assert/strict';
import { filterCommits, textPaths } from '../../../analysis';
import type { Commit } from '../../../git';
import { commit } from './helpers';

suite('filterCommits', () => {
	test('drops paths that no longer exist, and commits left empty', () => {
		assert.deepEqual(
			filterCommits([commit('a.ts', 'gone.ts'), commit('gone.ts')], new Set(['a.ts'])),
			[commit('a.ts')],
		);
	});

	test('drops lockfiles at any depth', () => {
		const existing = new Set(['package-lock.json', 'sub/Cargo.lock', 'py/uv.lock', 'my-go.sum']);
		assert.deepEqual(filterCommits([commit(...existing)], existing), [commit('my-go.sum')]);
	});

	test('drops a path from every commit once any commit reports it as binary', () => {
		const binary: Commit = { time: 0, files: [{ path: 'data', binary: true, changedLines: 0 }] };
		assert.deepEqual(
			filterCommits([binary, commit('data', 'a.ts')], new Set(['data', 'a.ts'])),
			[commit('a.ts')],
		);
	});
});

suite('textPaths', () => {
	test('drops excluded paths', () => {
		assert.deepEqual(
			textPaths([commit('a.ts', 'gen/b.ts')], (path) => path.startsWith('gen/')),
			new Set(['a.ts']),
		);
	});
});
