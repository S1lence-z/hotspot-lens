export { findRepoRoot, readLog } from './client';
export { GitError } from './errors';
export type { GitErrorKind } from './errors';
export type { Commit, FileChange } from './models';
export { COMMIT_MARKER, parseLog } from './parser';
