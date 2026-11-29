import * as vscode from 'vscode';

export interface About {
	/** Command shown as the info button in the panel's title bar. */
	command: string;
	title: string;
	paragraphs: readonly string[];
}

/** Must match the `about*` commands and their `view/title` entries in package.json. */
export const ABOUT: readonly About[] = [
	{
		command: 'hotspotLens.aboutHotspots',
		title: 'Hotspots',
		paragraphs: [
			'Files that changed often and are long: the score is the number of changes in the analyzed period × the lines in the file now. Shows the top 20.',
			'Each row: changes · lines added + deleted · lines in the file · when it last changed.',
			'Test files are hidden here by default; see "Hide from Hotspots" in Settings. A hotspot is a hint, not proof: a big, busy file can be fine.',
		],
	},
	{
		command: 'hotspotLens.aboutFolderHotspots',
		title: 'Folder Hotspots',
		paragraphs: [
			'Ranks folders by the total of all the files directly in them, not only those in the top 20 of Hotspots. A folder can come first here even if none of its files is a hotspot on its own.',
			'Subfolders are ranked separately. A commit that touches several files in a folder counts once. The sort order and the "Hide from Hotspots" patterns are the same as in Hotspots.',
		],
	},
	{
		command: 'hotspotLens.aboutChangesTogether',
		title: 'Changes Together',
		paragraphs: [
			'Files that changed in the same commits as the open file: the top 5 with at least 2 shared commits.',
			'"34× (71 %)" means 34 shared commits, which is 71 % of the open file\'s commits.',
			'Files that keep changing together often depend on each other, even across modules. When you change the open file, check these too.',
		],
	},
	{
		command: 'hotspotLens.aboutMissedCompanions',
		title: 'Missed Companions',
		paragraphs: [
			'Files you have not edited that usually change together with the ones you have, according to git status.',
			'A file is listed when it was in a large enough share and number of an edited file\'s commits; see "Missed companions from" in Settings. Shows the top 10.',
			'"71 % · with Order.ts (+1)" names the edited file with the strongest link; +1 means one more edited file points to it. The panel updates when you save, stage, commit or switch branches, on window focus and on refresh.',
		],
	},
	{
		command: 'hotspotLens.aboutSettings',
		title: 'Settings',
		paragraphs: [
			'Click a row to change it. Values are saved in your user settings, or in the workspace settings if they are already set there.',
			'Changing the history or "Hide everywhere" re-runs the analysis; the other rows only redraw the panels.',
		],
	},
];

export const showAbout = async ({ title, paragraphs }: About): Promise<void> => {
	await vscode.window.showInformationMessage(title, { modal: true, detail: paragraphs.join('\n\n') });
};
