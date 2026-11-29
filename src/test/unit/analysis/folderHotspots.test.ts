import * as assert from 'node:assert/strict';
import { buildIndex, folderHotspots, latestChanges, sumChangedLines } from '../../../analysis';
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

suite('folderHotspots', () => {
	test('sums the files directly in a folder; a shared commit counts once', () => {
		const analysis = analyzed(
			[at(50, 'src/a.ts', 'src/b.ts'), at(90, 'src/a.ts'), at(70, 'src/deep/c.ts'), at(10, 'README.md')],
			{ 'src/a.ts': 10, 'src/b.ts': 30, 'src/deep/c.ts': 5, 'README.md': 7 },
		);
		assert.deepEqual(folderHotspots(analysis, options()), [
			{ path: 'src', files: 2, commits: 2, lines: 40, changedLines: 3, score: 80, lastChanged: 90 },
			{ path: '', files: 1, commits: 1, lines: 7, changedLines: 1, score: 7, lastChanged: 10 },
			{ path: 'src/deep', files: 1, commits: 1, lines: 5, changedLines: 1, score: 5, lastChanged: 70 },
		]);
	});

	test('orders by the sort key', () => {
		const analysis = analyzed([...times(5, 'often/a.ts'), commit('long/a.ts')], { 'often/a.ts': 1, 'long/a.ts': 100 });
		assert.deepEqual(paths(folderHotspots(analysis, options({ sortBy: 'commits' }))), ['often', 'long']);
		assert.deepEqual(paths(folderHotspots(analysis, options({ sortBy: 'lines' }))), ['long', 'often']);
	});

	test('hidden files are left out of the totals', () => {
		const analysis = analyzed([commit('src/a.ts', 'src/a.test.ts', 'test/b.ts')], { 'src/a.ts': 1, 'src/a.test.ts': 9, 'test/b.ts': 9 });
		const hidden = (path: string) => path.includes('test');
		assert.deepEqual(folderHotspots(analysis, options({ hidden })), [
			{ path: 'src', files: 1, commits: 1, lines: 1, changedLines: 1, score: 1, lastChanged: 0 },
		]);
	});

	test('cuts to the limit', () => {
		const analysis = analyzed([commit('a/x.ts', 'b/x.ts', 'c/x.ts')], { 'a/x.ts': 1, 'b/x.ts': 1, 'c/x.ts': 1 });
		assert.deepEqual(paths(folderHotspots(analysis, options({ limit: 2 }))), ['a', 'b']);
	});
});
