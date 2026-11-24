import * as assert from 'node:assert/strict';
import { matcher } from '../../../analysis';
import { DEFAULT_SETTINGS } from '../../../settings/models';

suite('matcher', () => {
	test('no patterns match nothing', () => {
		assert.equal(matcher([])('a.ts'), false);
	});

	test('any of the patterns, dotfiles included', () => {
		const isMatch = matcher(['dist/**', '**/*.gen.ts']);
		assert.equal(isMatch('dist/.cache/a.js'), true);
		assert.equal(isMatch('src/.hidden/a.gen.ts'), true);
		assert.equal(isMatch('src/a.ts'), false);
	});

	const isTest = matcher(DEFAULT_SETTINGS.excludeFromHotspots);

	for (const path of [
		'a.test.ts',
		'src/a.spec.tsx',
		'pkg/a_test.go',
		'test_a.py',
		'test/a.ts',
		'src/test/unit/a.ts',
		'tests/a.py',
		'src/__tests__/a.js',
	]) {
		test(`default patterns hide ${path}`, () => assert.equal(isTest(path), true));
	}

	for (const path of ['src/contest.ts', 'latest/a.ts', 'src/testing.ts', 'attests/a.ts', 'src/spec.ts']) {
		test(`default patterns keep ${path}`, () => assert.equal(isTest(path), false));
	}
});
