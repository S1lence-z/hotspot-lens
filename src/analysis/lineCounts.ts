import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const CONCURRENCY = 32;
const NEWLINE = 0x0a;

/** `undefined` when the path is not a readable regular file. */
export const countLines = async (path: string): Promise<number | undefined> => {
	try {
		// Symlinks and submodules are tracked paths too, but have no lines of their own.
		if (!(await lstat(path)).isFile()) {
			return undefined;
		}
		const content = await readFile(path);
		let lines = 0;
		for (let at = content.indexOf(NEWLINE); at !== -1; at = content.indexOf(NEWLINE, at + 1)) {
			lines++;
		}
		return content.length > 0 && content.at(-1) !== NEWLINE ? lines + 1 : lines;
	} catch {
		return undefined;
	}
};

/** Line counts of the paths that exist under `root`. */
export const countAllLines = async (root: string, paths: Iterable<string>): Promise<Map<string, number>> => {
	const lines = new Map<string, number>();
	const queue = [...paths];
	const worker = async (): Promise<void> => {
		for (let path = queue.pop(); path !== undefined; path = queue.pop()) {
			const count = await countLines(join(root, path));
			if (count !== undefined) {
				lines.set(path, count);
			}
		}
	};
	await Promise.all(Array.from({ length: CONCURRENCY }, worker));
	return lines;
};
