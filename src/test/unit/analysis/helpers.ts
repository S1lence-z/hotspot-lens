import type { Commit } from '../../../git';

export const commit = (...paths: string[]): Commit => ({ files: paths.map((path) => ({ path, binary: false, changedLines: 1 })) });
export const times = (count: number, ...paths: string[]): Commit[] => Array.from({ length: count }, () => commit(...paths));
export const paths = (items: readonly { path: string }[]): string[] => items.map(({ path }) => path);
