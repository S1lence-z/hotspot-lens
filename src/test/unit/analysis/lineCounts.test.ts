import * as assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { countAllLines, countLines } from '../../../analysis';

suite('lineCounts', () => {
	let root = '';

	setup(async () => {
		root = await mkdtemp(join(tmpdir(), 'hotspot-lens-'));
	});

	teardown(() => rm(root, { recursive: true }));

	const write = async (content: string): Promise<string> => {
		const path = join(root, 'file.txt');
		await writeFile(path, content);
		return path;
	};

	test('counts every line, blank ones and an unterminated last one included', async () => {
		assert.equal(await countLines(await write('')), 0);
		assert.equal(await countLines(await write('a')), 1);
		assert.equal(await countLines(await write('a\n')), 1);
		assert.equal(await countLines(await write('a\n\nb')), 3);
		assert.equal(await countLines(await write('a\r\nb\r\n')), 2);
	});

	test('keeps only existing regular files', async () => {
		await write('a\nb\n');
		await mkdir(join(root, 'dir'));
		await symlink('file.txt', join(root, 'link'));
		assert.deepEqual(
			await countAllLines(root, ['file.txt', 'dir', 'link', 'missing.txt']),
			new Map([['file.txt', 2]]),
		);
	});
});
