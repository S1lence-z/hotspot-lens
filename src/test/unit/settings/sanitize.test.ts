import * as assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from '../../../settings/models';
import { MAX_DAYS, sanitize } from '../../../settings/sanitize';

suite('sanitize', () => {
	test('missing and wrongly typed values fall back to the defaults', () => {
		assert.deepEqual(sanitize({}), DEFAULT_SETTINGS);
		assert.deepEqual(sanitize({ days: '30' }), DEFAULT_SETTINGS);
		assert.deepEqual(sanitize({ days: NaN }), DEFAULT_SETTINGS);
	});

	test('days are whole and within range', () => {
		assert.equal(sanitize({ days: 30.9 }).days, 30);
		assert.equal(sanitize({ days: -5 }).days, 1);
		assert.equal(sanitize({ days: 1e9 }).days, MAX_DAYS);
	});
});
