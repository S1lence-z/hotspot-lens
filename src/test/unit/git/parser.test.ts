import * as assert from 'node:assert/strict';
import { COMMIT_MARKER as C, parseLog } from '../../../git';

const text = (path: string, changedLines: number) => ({ path, binary: false, changedLines });

suite('parseLog', () => {
	test('empty output', () => {
		assert.deepEqual(parseLog(''), []);
	});

	test('single commit', () => {
		assert.deepEqual(parseLog(`${C}\x001\t2\ta.ts\x003\t0\tsrc/b.ts\0`), [
			{ files: [text('a.ts', 3), text('src/b.ts', 3)] },
		]);
	});

	test('several commits, entries separated by NUL only', () => {
		assert.deepEqual(parseLog(`${C}\x001\t2\ta.ts\0\0${C}\x005\t5\tb.ts\0`), [
			{ files: [text('a.ts', 3)] },
			{ files: [text('b.ts', 10)] },
		]);
	});

	test('first entry glued to the marker by newlines', () => {
		assert.deepEqual(parseLog(`${C}\n\n1\t2\ta.ts\x003\t4\tb.ts\0${C}\n\n1\t1\tc.ts\0`), [
			{ files: [text('a.ts', 3), text('b.ts', 7)] },
			{ files: [text('c.ts', 2)] },
		]);
	});

	test('first entry after the marker preceded by a newline', () => {
		assert.deepEqual(parseLog(`${C}\0\n1\t2\ta.ts\0`), [{ files: [text('a.ts', 3)] }]);
	});

	test('spaces, Unicode, tabs and newlines in paths', () => {
		const paths = ['my file.ts', 'složka/žluťoučký kůň.ts', 'tab\there.ts', 'new\nline.ts', `${C}.ts`];
		assert.deepEqual(parseLog(`${C}\0${paths.map((path) => `1\t1\t${path}\0`).join('')}`), [
			{ files: paths.map((path) => text(path, 2)) },
		]);
	});

	test('binary file', () => {
		assert.deepEqual(parseLog(`${C}\0-\t-\tlogo.png\0`), [{ files: [{ path: 'logo.png', binary: true, changedLines: 0 }] }]);
	});

	test('commit with no files', () => {
		assert.deepEqual(parseLog(`${C}\0${C}\x001\t0\ta.ts\0`), [{ files: [] }, { files: [text('a.ts', 1)] }]);
	});
});
