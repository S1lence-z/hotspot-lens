import * as assert from 'node:assert/strict';
import { buildIndex, missedCompanions } from '../../../analysis';
import type { MissedOptions } from '../../../analysis';
import { paths, times } from './helpers';

const options = (overrides: Partial<MissedOptions> = {}): MissedOptions => ({
	minPercent: 50,
	minCommits: 5,
	limit: 10,
	...overrides,
});

suite('missedCompanions', () => {
	test('lists unedited files that usually change with an edited one', () => {
		const index = buildIndex([...times(5, 'a.ts', 'b.ts'), ...times(2, 'a.ts')]);
		assert.deepEqual(missedCompanions(index, new Set(['a.ts']), options()), [
			{ path: 'b.ts', shared: 5, percent: 71, because: 'a.ts', others: 0 },
		]);
	});

	test('leaves out files that are already edited', () => {
		const index = buildIndex(times(5, 'a.ts', 'b.ts'));
		assert.deepEqual(missedCompanions(index, new Set(['a.ts', 'b.ts']), options()), []);
	});

	test('needs both thresholds', () => {
		const tooFew = buildIndex(times(4, 'a.ts', 'b.ts'));
		const tooRare = buildIndex([...times(5, 'a.ts', 'b.ts'), ...times(6, 'a.ts')]);
		const exactly = buildIndex([...times(5, 'a.ts', 'b.ts'), ...times(5, 'a.ts')]);
		const edited = new Set(['a.ts']);
		assert.deepEqual(missedCompanions(tooFew, edited, options()), []);
		assert.deepEqual(missedCompanions(tooRare, edited, options()), []);
		assert.deepEqual(paths(missedCompanions(exactly, edited, options())), ['b.ts']);
	});

	test('is directional', () => {
		const index = buildIndex([...times(5, 'rare.ts', 'common.ts'), ...times(20, 'common.ts')]);
		assert.deepEqual(paths(missedCompanions(index, new Set(['rare.ts']), options())), ['common.ts']);
		assert.deepEqual(missedCompanions(index, new Set(['common.ts']), options()), []);
	});

	test('several edited files give one row with the strongest reason', () => {
		const index = buildIndex([
			...times(6, 'a.ts', 'missing.ts'),
			...times(4, 'a.ts'),
			...times(8, 'b.ts', 'missing.ts'),
			...times(5, 'c.ts', 'missing.ts'),
			...times(5, 'c.ts'),
		]);
		for (const edited of [['a.ts', 'b.ts', 'c.ts'], ['c.ts', 'b.ts', 'a.ts']]) {
			assert.deepEqual(missedCompanions(index, new Set(edited), options()), [
				{ path: 'missing.ts', shared: 8, percent: 100, because: 'b.ts', others: 2 },
			]);
		}
	});

	test('orders by %, then shared commits, then path, and cuts to the limit', () => {
		const index = buildIndex([
			...times(5, 'a.ts', 'd.ts', 'c.ts'),
			...times(6, 'b.ts', 'e.ts'),
			...times(5, 'a.ts', 'f.ts', 'c.ts', 'd.ts'),
		]);
		const missed = missedCompanions(index, new Set(['a.ts', 'b.ts']), options());
		assert.deepEqual(paths(missed), ['c.ts', 'd.ts', 'e.ts', 'f.ts']);
		assert.deepEqual(paths(missedCompanions(index, new Set(['a.ts', 'b.ts']), options({ limit: 2 }))), ['c.ts', 'd.ts']);
	});

	test('edited files without history', () => {
		assert.deepEqual(missedCompanions(buildIndex([]), new Set(['new.ts']), options()), []);
	});
});
