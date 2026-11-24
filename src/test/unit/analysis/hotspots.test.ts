import * as assert from 'node:assert/strict';
import { buildIndex, hotspots } from '../../../analysis';
import { commit, paths, times } from './helpers';

const none = () => false;

suite('hotspots', () => {
	test('orders by commits × lines', () => {
		const index = buildIndex([...times(48, 'OrderService.ts'), ...times(60, 'UserApi.ts'), ...times(5, 'config.ts')]);
		const lines = new Map([['OrderService.ts', 920], ['UserApi.ts', 300], ['config.ts', 2000]]);
		assert.deepEqual(hotspots({ index, lines }, { hidden: none, limit: 20 }), [
			{ path: 'OrderService.ts', commits: 48, lines: 920, score: 44160 },
			{ path: 'UserApi.ts', commits: 60, lines: 300, score: 18000 },
			{ path: 'config.ts', commits: 5, lines: 2000, score: 10000 },
		]);
	});

	test('cuts to the limit and breaks ties by path', () => {
		const index = buildIndex([commit('c.ts', 'a.ts', 'b.ts')]);
		const lines = new Map([['a.ts', 1], ['b.ts', 1], ['c.ts', 1]]);
		assert.deepEqual(paths(hotspots({ index, lines }, { hidden: none, limit: 2 })), ['a.ts', 'b.ts']);
	});

	test('hidden files do not use up the limit', () => {
		const index = buildIndex([commit('a.test.ts', 'b.ts', 'c.ts')]);
		const lines = new Map([['a.test.ts', 9], ['b.ts', 2], ['c.ts', 1]]);
		const hidden = (path: string) => path === 'a.test.ts';
		assert.deepEqual(paths(hotspots({ index, lines }, { hidden, limit: 2 })), ['b.ts', 'c.ts']);
	});
});
