import * as assert from 'node:assert/strict';
import { patternsLabel, periodLabel } from '../../../settings/labels';

suite('labels', () => {
	test('a preset period goes by its name, any other by its days', () => {
		assert.equal(periodLabel(182), '6 months');
		assert.equal(periodLabel(1), '1 day');
		assert.equal(periodLabel(45), '45 days');
	});

	test('patterns are counted', () => {
		assert.equal(patternsLabel([]), 'none');
		assert.equal(patternsLabel(['a']), '1 pattern');
		assert.equal(patternsLabel(['a', 'b']), '2 patterns');
	});
});
