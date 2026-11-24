import * as assert from 'node:assert/strict';
import { parseStatus } from '../../../git';

suite('parseStatus', () => {
	test('empty output', () => {
		assert.deepEqual(parseStatus(''), new Set());
	});

	test('staged, unstaged, both, untracked and deleted', () => {
		assert.deepEqual(
			parseStatus('M  staged.ts\0 M unstaged.ts\0MM both.ts\0?? new.ts\0 D gone.ts\0'),
			new Set(['staged.ts', 'unstaged.ts', 'both.ts', 'new.ts', 'gone.ts']),
		);
	});

	test('spaces and Unicode in paths', () => {
		assert.deepEqual(
			parseStatus(' M my file.ts\0?? složka/kůň.ts\0 M  leading space.ts\0'),
			new Set(['my file.ts', 'složka/kůň.ts', ' leading space.ts']),
		);
	});
});
