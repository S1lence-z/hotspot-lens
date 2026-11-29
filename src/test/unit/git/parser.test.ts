import * as assert from 'node:assert/strict';
import { COMMIT_MARKER, parseLog } from '../../../git';

const C = `${COMMIT_MARKER} 1700000000`;

const text = (path: string, changedLines: number) => ({ path, binary: false, changedLines });

suite('parseLog', () => {
	test('empty output', () => {
		assert.deepEqual(parseLog(''), []);
	});

	test('single commit', () => {
		assert.deepEqual(parseLog(`${C}\x001\t2\ta.ts\x003\t0\tsrc/b.ts\0`), [
			{ time: 1700000000, files: [text('a.ts', 3), text('src/b.ts', 3)] },
		]);
	});

	test('several commits, entries separated by NUL only', () => {
		assert.deepEqual(parseLog(`${C}\x001\t2\ta.ts\0\0${C}\x005\t5\tb.ts\0`), [
			{ time: 1700000000, files: [text('a.ts', 3)] },
			{ time: 1700000000, files: [text('b.ts', 10)] },
		]);
	});

	test('first entry glued to the marker by newlines', () => {
		assert.deepEqual(parseLog(`${C}\n\n1\t2\ta.ts\x003\t4\tb.ts\0${C}\n\n1\t1\tc.ts\0`), [
			{ time: 1700000000, files: [text('a.ts', 3), text('b.ts', 7)] },
			{ time: 1700000000, files: [text('c.ts', 2)] },
		]);
	});

	test('first entry after the marker preceded by a newline', () => {
		assert.deepEqual(parseLog(`${C}\0\n1\t2\ta.ts\0`), [{ time: 1700000000, files: [text('a.ts', 3)] }]);
	});

	test('spaces, Unicode, tabs and newlines in paths', () => {
		const paths = ['my file.ts', 'složka/žluťoučký kůň.ts', 'tab\there.ts', 'new\nline.ts', `${COMMIT_MARKER}.ts`];
		assert.deepEqual(parseLog(`${C}\0${paths.map((path) => `1\t1\t${path}\0`).join('')}`), [
			{ time: 1700000000, files: paths.map((path) => text(path, 2)) },
		]);
	});

	test('binary file', () => {
		assert.deepEqual(parseLog(`${C}\0-\t-\tlogo.png\0`), [{ time: 1700000000, files: [{ path: 'logo.png', binary: true, changedLines: 0 }] }]);
	});

	test('commit time', () => {
		assert.deepEqual(parseLog(`${COMMIT_MARKER} 12\0${COMMIT_MARKER} 34\n\n1\t0\ta.ts\0`).map(({ time }) => time), [12, 34]);
	});

	test('commit with no files', () => {
		assert.deepEqual(parseLog(`${C}\0${C}\x001\t0\ta.ts\0`), [{ time: 1700000000, files: [] }, { time: 1700000000, files: [text('a.ts', 1)] }]);
	});
});
