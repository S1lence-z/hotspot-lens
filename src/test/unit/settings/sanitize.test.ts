import * as assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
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

	test('patterns are trimmed, non-empty strings', () => {
		assert.deepEqual(sanitize({ exclude: [' a/** ', '', '  ', 1, null] }).exclude, ['a/**']);
		assert.deepEqual(sanitize({ excludeFromHotspots: [] }).excludeFromHotspots, []);
		assert.deepEqual(sanitize({ exclude: 'a/**' }).exclude, []);
	});

	test('negated patterns are dropped', () => {
		assert.deepEqual(sanitize({ exclude: ['!src/**', ' !a', 'a/!b'] }).exclude, ['a/!b']);
	});

	test('unknown sort keys fall back', () => {
		assert.equal(sanitize({ sortBy: 'lines' }).sortBy, 'lines');
		assert.equal(sanitize({ sortBy: 'path' }).sortBy, 'score');
	});

	test('unknown layouts fall back', () => {
		assert.equal(sanitize({ viewAs: 'list' }).viewAs, 'list');
		assert.equal(sanitize({ viewAs: 'grid' }).viewAs, 'tree');
	});

	test('thresholds stay within range', () => {
		assert.equal(sanitize({ missedMinPercent: 0 }).missedMinPercent, 1);
		assert.equal(sanitize({ missedMinPercent: 150 }).missedMinPercent, 100);
		assert.equal(sanitize({ missedMinCommits: 1 }).missedMinCommits, 2);
	});

	test('defaults match package.json', () => {
		const { contributes } = JSON.parse(readFileSync(join(__dirname, '../../../../package.json'), 'utf8'));
		for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
			assert.deepEqual(contributes.configuration.properties[`hotspotLens.${key}`].default, value, key);
		}
	});
});
