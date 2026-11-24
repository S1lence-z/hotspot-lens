export type GitErrorKind = 'noGit' | 'noRepo' | 'failed';

export class GitError extends Error {
	constructor(readonly kind: GitErrorKind, message: string) {
		super(message);
		this.name = 'GitError';
	}
}
