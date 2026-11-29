export { findGitDirs, findRepoRoot, readLog, readStatus } from './client';
export { GitError } from './errors';
export type { GitErrorKind } from './errors';
export type { Commit, FileChange, GitDirs } from './models';
export { COMMIT_MARKER, parseLog } from './parser';
export { parseStatus } from './statusParser';
