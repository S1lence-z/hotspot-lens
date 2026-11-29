export { analyze } from './analyze';
export { sumChangedLines } from './changedLines';
export { changesTogether } from './changesTogether';
export { filterCommits, textPaths } from './filters';
export { folderHotspots, folderOf } from './folderHotspots';
export { matcher } from './globs';
export type { PathTest } from './globs';
export { buildIndex } from './historyIndex';
export { hotspots } from './hotspots';
export { latestChanges } from './lastChanged';
export { countAllLines, countLines } from './lineCounts';
export { missedCompanions } from './missedCompanions';
export { SORT_KEYS } from './models';
export { buildTree } from './tree';
export type { FileNode, FolderNode, TreeNode } from './tree';
export type {
	Analysis,
	AnalyzeOptions,
	CoChange,
	FolderHotspot,
	HistoryIndex,
	Hotspot,
	HotspotOptions,
	MissedCompanion,
	MissedOptions,
	SortKey,
} from './models';
