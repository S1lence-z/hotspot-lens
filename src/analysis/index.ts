export { analyze } from './analyze';
export { changesTogether } from './changesTogether';
export { filterCommits, textPaths } from './filters';
export { matcher } from './globs';
export type { PathTest } from './globs';
export { buildIndex } from './historyIndex';
export { hotspots } from './hotspots';
export { countAllLines, countLines } from './lineCounts';
export type {
	Analysis,
	AnalyzeOptions,
	CoChange,
	HistoryIndex,
	Hotspot,
	HotspotOptions,
} from './models';
