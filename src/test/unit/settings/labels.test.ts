import * as assert from 'node:assert/strict';
import { ageLabel, patternsLabel, periodLabel } from '../../../settings/labels';

suite('labels', () => {
	test('a preset period goes by its name, any other by its days', () => {
		assert.equal(periodLabel(182), '6 months');
		assert.equal(periodLabel(1), '1 day');
		assert.equal(periodLabel(45), '45 days');
	});

	test('age goes from days to weeks to months', () => {
		const day = 86400;
		const ago = (days: number): string => ageLabel(1e9 - days * day, 1e9);
		assert.equal(ago(0.5), 'today');
		assert.equal(ago(1), '1 day ago');
		assert.equal(ago(13), '13 days ago');
		assert.equal(ago(14), '2 weeks ago');
		assert.equal(ago(59), '8 weeks ago');
		assert.equal(ago(60), '2 months ago');
	});

	test('patterns are counted', () => {
		assert.equal(patternsLabel([]), 'none');
		assert.equal(patternsLabel(['a']), '1 pattern');
		assert.equal(patternsLabel(['a', 'b']), '2 patterns');
	});
});
