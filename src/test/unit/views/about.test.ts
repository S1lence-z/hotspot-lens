import * as assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

interface Contributes {
	commands: { command: string }[];
	menus: { 'view/title': { command: string; when: string }[] };
	views: { hotspotLens: { id: string }[] };
}

/** Plain mocha cannot load the views barrel, so the commands are read from the source. */
suite('about buttons', () => {
	const root = join(__dirname, '../../../..');
	const { contributes }: { contributes: Contributes } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
	const source = readFileSync(join(root, 'src/views/about.ts'), 'utf8');
	const commands = [...source.matchAll(/command: '([^']+)'/g)].map(([, command]) => command);

	test('every panel has an info button', () => {
		const buttons = contributes.menus['view/title'].filter(({ command }) => commands.includes(command));
		for (const { id } of contributes.views.hotspotLens) {
			assert.ok(buttons.some(({ when }) => when === `view == ${id}`), id);
		}
	});

	test('every info command is declared', () => {
		const declared = contributes.commands.map(({ command }) => command);
		assert.equal(commands.length, 5);
		for (const command of commands) {
			assert.ok(declared.includes(command), command);
		}
	});
});
