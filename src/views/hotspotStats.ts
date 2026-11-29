import type { Hotspot } from '../analysis';
import { ageLabel, plural } from '../settings';

/** `48 changes · 2310 lines changed · 920 lines · 3 days ago` */
export const hotspotStats = ({ commits, changedLines, lines, lastChanged }: Hotspot): string =>
	[
		plural(commits, 'change'),
		`${plural(changedLines, 'line')} changed`,
		plural(lines, 'line'),
		ageLabel(lastChanged, Date.now() / 1000),
	].join(' · ');
