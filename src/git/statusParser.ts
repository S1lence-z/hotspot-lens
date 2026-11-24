/** Parses `git status --porcelain=v1 -z --no-renames` into the paths it lists. */
export const parseStatus = (output: string): Set<string> =>
	new Set(
		output
			.split('\0')
			// Two status letters and a space precede the path.
			.filter((entry) => entry.length > 3)
			.map((entry) => entry.slice(3)),
	);
