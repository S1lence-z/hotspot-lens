import type { Commit } from './parse';

export interface Hotspot {
	path: string;
	commits: number;
	lines: number;
	score: number;
}

export interface CoChange {
	path: string;
	shared: number;
	/** Share of the active file's commits, 0–100. */
	percent: number;
}

/** File path → commits that touched it. */
export type HistoryIndex = ReadonlyMap<string, readonly Commit[]>;

const MIN_SHARED_COMMITS = 2;

const LOCKFILES = new Set([
	'package-lock.json',
	'npm-shrinkwrap.json',
	'yarn.lock',
	'pnpm-lock.yaml',
	'Cargo.lock',
	'poetry.lock',
	'composer.lock',
	'Gemfile.lock',
	'go.sum',
]);

const isLockfile = (path: string): boolean => LOCKFILES.has(path.slice(path.lastIndexOf('/') + 1));

const byPath = (a: { path: string }, b: { path: string }): number =>
	a.path < b.path ? -1 : a.path > b.path ? 1 : 0;

/** Paths that are neither lockfiles nor reported as binary in any commit. */
export const textPaths = (commits: readonly Commit[]): Set<string> => {
	const paths = new Set<string>();
	const binaries = new Set<string>();
	for (const { path, binary } of commits.flatMap((commit) => commit.files)) {
		if (binary) {
			binaries.add(path);
		} else if (!isLockfile(path)) {
			paths.add(path);
		}
	}
	binaries.forEach((path) => paths.delete(path));
	return paths;
};

/** Drops binaries, lockfiles and paths missing from `existing`, then commits left empty. */
export const filterCommits = (
	commits: readonly Commit[],
	existing: { has: (path: string) => boolean },
): Commit[] => {
	const kept = textPaths(commits);
	return commits
		.map(({ files }) => ({ files: files.filter(({ path }) => kept.has(path) && existing.has(path)) }))
		.filter(({ files }) => files.length > 0);
};

export const buildIndex = (commits: readonly Commit[]): HistoryIndex => {
	const index = new Map<string, Commit[]>();
	for (const commit of commits) {
		for (const { path } of commit.files) {
			const touching = index.get(path);
			if (touching) {
				touching.push(commit);
			} else {
				index.set(path, [commit]);
			}
		}
	}
	return index;
};

export const hotspots = (
	index: HistoryIndex,
	lines: ReadonlyMap<string, number>,
	limit: number,
): Hotspot[] =>
	[...index]
		.map(([path, touching]): Hotspot => {
			const commits = touching.length;
			const lineCount = lines.get(path) ?? 0;
			return { path, commits, lines: lineCount, score: commits * lineCount };
		})
		.sort((a, b) => b.score - a.score || byPath(a, b))
		.slice(0, limit);

export const changesTogether = (index: HistoryIndex, file: string, limit: number): CoChange[] => {
	const touching = index.get(file) ?? [];
	const shared = new Map<string, number>();
	for (const { files } of touching) {
		for (const { path } of files) {
			if (path !== file) {
				shared.set(path, (shared.get(path) ?? 0) + 1);
			}
		}
	}
	return [...shared]
		.filter(([, count]) => count >= MIN_SHARED_COMMITS)
		.map(([path, count]): CoChange => ({
			path,
			shared: count,
			percent: Math.round((count / touching.length) * 100),
		}))
		.sort((a, b) => b.shared - a.shared || byPath(a, b))
		.slice(0, limit);
};
