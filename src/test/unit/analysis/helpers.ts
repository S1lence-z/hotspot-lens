import type { Commit } from '../../../git';

export const commit = (...paths: string[]): Commit => ({ time: 0, files: paths.map((path) => ({ path, binary: false, changedLines: 1 })) });
export const at = (time: number, ...paths: string[]): Commit => ({ ...commit(...paths), time });
export const times = (count: number, ...paths: string[]): Commit[] => Array.from({ length: count }, () => commit(...paths));
export const paths = (items: readonly { path: string }[]): string[] => items.map(({ path }) => path);
