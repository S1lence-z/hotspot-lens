import * as assert from 'node:assert/strict';
import { buildIndex, changesTogether } from '../../../analysis';
import { commit, paths, times } from './helpers';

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
