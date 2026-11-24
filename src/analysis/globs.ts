import picomatch from 'picomatch';

export type PathTest = (path: string) => boolean;

/** Tests repo-relative paths; no patterns match nothing. */
export const matcher = (patterns: readonly string[]): PathTest => {
	if (patterns.length === 0) {
		return () => false;
	}
	const isMatch = picomatch([...patterns], { dot: true });
	return (path) => isMatch(path);
};
