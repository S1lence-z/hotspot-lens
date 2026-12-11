import type { Commit } from '../git';
import type { PathTest } from './globs';

const LOCKFILES = new Set([
	'package-lock.json',
	'npm-shrinkwrap.json',
	'yarn.lock',
	'pnpm-lock.yaml',
	'Cargo.lock',
	'poetry.lock',
	'uv.lock',
	'composer.lock',
	'Gemfile.lock',
	'go.sum',
]);

const isLockfile = (path: string): boolean => LOCKFILES.has(path.slice(path.lastIndexOf('/') + 1));

/** Paths that are neither lockfiles, excluded, nor reported as binary in any commit. */
export const textPaths = (commits: readonly Commit[], excluded: PathTest = () => false): Set<string> => {
	const paths = new Set<string>();
	const binaries = new Set<string>();
	for (const { path, binary } of commits.flatMap((commit) => commit.files)) {
		if (binary) {
			binaries.add(path);
		} else if (!isLockfile(path) && !excluded(path)) {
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
		.map(({ files, ...commit }) => ({ ...commit, files: files.filter(({ path }) => kept.has(path) && existing.has(path)) }))
		.filter(({ files }) => files.length > 0);
};
