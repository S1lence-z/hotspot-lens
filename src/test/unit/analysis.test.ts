import * as assert from 'node:assert/strict';
import { buildIndex, changesTogether, filterCommits, hotspots } from '../../analysis';
import type { Commit } from '../../parse';

const commit = (...paths: string[]): Commit => ({ files: paths.map((path) => ({ path, binary: false })) });
const times = (count: number, ...paths: string[]): Commit[] => Array.from({ length: count }, () => commit(...paths));
const paths = (items: readonly { path: string }[]): string[] => items.map(({ path }) => path);

suite('filterCommits', () => {
	test('drops paths that no longer exist, and commits left empty', () => {
		assert.deepEqual(
			filterCommits([commit('a.ts', 'gone.ts'), commit('gone.ts')], new Set(['a.ts'])),
			[commit('a.ts')],
		);
	});

	test('drops lockfiles at any depth', () => {
		const existing = new Set(['package-lock.json', 'sub/Cargo.lock', 'my-go.sum']);
		assert.deepEqual(filterCommits([commit(...existing)], existing), [commit('my-go.sum')]);
	});

	test('drops a path from every commit once any commit reports it as binary', () => {
		const binary: Commit = { files: [{ path: 'data', binary: true }] };
		assert.deepEqual(
			filterCommits([binary, commit('data', 'a.ts')], new Set(['data', 'a.ts'])),
			[commit('a.ts')],
		);
	});
});

suite('hotspots', () => {
	test('orders by commits × lines', () => {
		const index = buildIndex([...times(48, 'OrderService.ts'), ...times(60, 'UserApi.ts'), ...times(5, 'config.ts')]);
		const lines = new Map([['OrderService.ts', 920], ['UserApi.ts', 300], ['config.ts', 2000]]);
		assert.deepEqual(hotspots(index, lines, 20), [
			{ path: 'OrderService.ts', commits: 48, lines: 920, score: 44160 },
			{ path: 'UserApi.ts', commits: 60, lines: 300, score: 18000 },
			{ path: 'config.ts', commits: 5, lines: 2000, score: 10000 },
		]);
	});

	test('cuts to the limit and breaks ties by path', () => {
		const index = buildIndex([commit('c.ts', 'a.ts', 'b.ts')]);
		const lines = new Map([['a.ts', 1], ['b.ts', 1], ['c.ts', 1]]);
		assert.deepEqual(paths(hotspots(index, lines, 2)), ['a.ts', 'b.ts']);
	});
});

suite('changesTogether', () => {
	test('ranks by shared commits, with % of the active file’s commits', () => {
		const index = buildIndex([...times(2, 'a.ts', 'b.ts', 'c.ts'), ...times(3, 'a.ts', 'c.ts'), ...times(2, 'a.ts'), ...times(9, 'b.ts')]);
		assert.deepEqual(changesTogether(index, 'a.ts', 5), [
			{ path: 'c.ts', shared: 5, percent: 71 },
			{ path: 'b.ts', shared: 2, percent: 29 },
		]);
	});

	test('needs at least two shared commits', () => {
		const index = buildIndex([commit('a.ts', 'once.ts'), ...times(2, 'a.ts', 'twice.ts')]);
		assert.deepEqual(paths(changesTogether(index, 'a.ts', 5)), ['twice.ts']);
	});

	test('cuts to the limit and breaks ties by path', () => {
		const index = buildIndex(times(2, 'a.ts', 'd.ts', 'c.ts', 'b.ts'));
		assert.deepEqual(paths(changesTogether(index, 'a.ts', 2)), ['b.ts', 'c.ts']);
	});

	test('file missing from history', () => {
		assert.deepEqual(changesTogether(buildIndex(times(2, 'a.ts', 'b.ts')), 'new.ts', 5), []);
	});
});
