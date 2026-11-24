export interface Settings {
	days: number;
}

/** Must match the defaults in package.json. */
export const DEFAULT_SETTINGS: Settings = {
	days: 182,
};
