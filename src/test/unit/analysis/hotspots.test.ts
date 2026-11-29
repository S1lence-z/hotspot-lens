import * as assert from 'node:assert/strict';
import { buildIndex, hotspots, latestChanges, sumChangedLines } from '../../../analysis';
import type { HotspotOptions } from '../../../analysis';
import type { Commit } from '../../../git';
import { at, commit, paths, times } from './helpers';

const analyzed = (commits: readonly Commit[], lines: Record<string, number>) => ({
	index: buildIndex(commits),
	lines: new Map(Object.entries(lines)),
	changedLines: sumChangedLines(commits),
	lastChanged: latestChanges(commits),
});

const options = (overrides: Partial<HotspotOptions> = {}): HotspotOptions => ({
	sortBy: 'score',
	hidden: () => false,
	limit: 20,
	...overrides,
});

suite('hotspots', () => {
	test('orders by commits × lines', () => {
		const analysis = analyzed(
			[...times(48, 'OrderService.ts'), ...times(60, 'UserApi.ts'), ...times(5, 'config.ts')],
			{ 'OrderService.ts': 920, 'UserApi.ts': 300, 'config.ts': 2000 },
		);
		assert.deepEqual(hotspots(analysis, options()), [
			{ path: 'OrderService.ts', commits: 48, lines: 920, changedLines: 48, score: 44160, lastChanged: 0 },
			{ path: 'UserApi.ts', commits: 60, lines: 300, changedLines: 60, score: 18000, lastChanged: 0 },
			{ path: 'config.ts', commits: 5, lines: 2000, changedLines: 5, score: 10000, lastChanged: 0 },
		]);
	});

	test('orders by each sort key', () => {
		const rewrite: Commit = { time: 0, files: [{ path: 'rewritten.ts', binary: false, changedLines: 500 }] };
		const analysis = analyzed(
			[...times(9, 'often.ts'), ...times(5, 'score.ts'), commit('long.ts'), rewrite],
			{ 'often.ts': 10, 'score.ts': 100, 'long.ts': 400, 'rewritten.ts': 50 },
		);
		const first = (sortBy: HotspotOptions['sortBy']) => hotspots(analysis, options({ sortBy }))[0]?.path;
		assert.equal(first('score'), 'score.ts');
		assert.equal(first('commits'), 'often.ts');
		assert.equal(first('changedLines'), 'rewritten.ts');
		assert.equal(first('lines'), 'long.ts');
	});

	test('breaks ties by score, then path', () => {
		const analysis = analyzed([commit('c.ts', 'b.ts', 'a.ts')], { 'a.ts': 1, 'b.ts': 1, 'c.ts': 2 });
		assert.deepEqual(paths(hotspots(analysis, options({ sortBy: 'commits' }))), ['c.ts', 'a.ts', 'b.ts']);
	});

	test('carries the newest commit time', () => {
		const analysis = analyzed([at(100, 'a.ts'), at(300, 'a.ts', 'b.ts'), at(200, 'a.ts')], { 'a.ts': 1, 'b.ts': 1 });
		assert.deepEqual(hotspots(analysis, options()).map(({ lastChanged }) => lastChanged), [300, 300]);
	});

	test('cuts to the limit', () => {
		const analysis = analyzed([commit('a.ts', 'b.ts', 'c.ts')], { 'a.ts': 1, 'b.ts': 1, 'c.ts': 1 });
		assert.deepEqual(paths(hotspots(analysis, options({ limit: 2 }))), ['a.ts', 'b.ts']);
	});

	test('hidden files do not use up the limit', () => {
		const analysis = analyzed([commit('a.test.ts', 'b.ts', 'c.ts')], { 'a.test.ts': 9, 'b.ts': 2, 'c.ts': 1 });
		const hidden = (path: string) => path === 'a.test.ts';
		assert.deepEqual(paths(hotspots(analysis, options({ hidden, limit: 2 }))), ['b.ts', 'c.ts']);
	});
});
