import * as assert from 'node:assert/strict';
import { buildTree } from '../../../analysis';
import type { TreeNode } from '../../../analysis';

const file = (path: string): { path: string } => ({ path });

/** `folder/` rows and file paths, indented by depth. */
const outline = (nodes: readonly TreeNode<{ path: string }>[], depth = 0): string[] =>
	nodes.flatMap((node) =>
		node.kind === 'file'
			? [`${'  '.repeat(depth)}${node.item.path}`]
			: [`${'  '.repeat(depth)}${node.label}/`, ...outline(node.children, depth + 1)],
	);

suite('buildTree', () => {
	test('groups files under their folders', () => {
		const tree = buildTree([file('src/a.ts'), file('lib/c.ts'), file('src/b.ts')]);
		assert.deepEqual(outline(tree), ['src/', '  src/a.ts', '  src/b.ts', 'lib/', '  lib/c.ts']);
	});

	test('folders come before files, each in the given order', () => {
		const tree = buildTree([file('z.ts'), file('src/b.ts'), file('a.ts'), file('src/a.ts')]);
		assert.deepEqual(outline(tree), ['src/', '  src/b.ts', '  src/a.ts', 'z.ts', 'a.ts']);
	});

	test('a chain of folders with nothing else becomes one row', () => {
		const [folder] = buildTree([file('src/test/unit/a.test.ts')]);
		assert.ok(folder?.kind === 'folder');
		assert.equal(folder.label, 'src/test/unit');
		assert.equal(folder.path, 'src/test/unit');
	});

	test('a folder with a file of its own is not merged', () => {
		const tree = buildTree([file('src/a.ts'), file('src/git/b.ts'), file('src/git/deep/down/c.ts')]);
		assert.deepEqual(outline(tree), [
			'src/',
			'  git/',
			'    deep/down/',
			'      src/git/deep/down/c.ts',
			'    src/git/b.ts',
			'  src/a.ts',
		]);
		const [src] = tree;
		assert.ok(src?.kind === 'folder');
		const [git] = src.children;
		assert.ok(git?.kind === 'folder');
		assert.equal(git.path, 'src/git');
	});

	test('no items give no nodes', () => {
		assert.deepEqual(buildTree([]), []);
	});
});
