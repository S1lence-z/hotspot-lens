export { analyze } from './analyze';
export { sumChangedLines } from './changedLines';
export { changesTogether } from './changesTogether';
export { filterCommits, textPaths } from './filters';
export { matcher } from './globs';
export type { PathTest } from './globs';
export { buildIndex } from './historyIndex';
export { hotspots } from './hotspots';
export { countAllLines, countLines } from './lineCounts';
export { SORT_KEYS } from './models';
export type {
	Analysis,
	AnalyzeOptions,
	CoChange,
	HistoryIndex,
	Hotspot,
	HotspotOptions,
	SortKey,
} from './models';
