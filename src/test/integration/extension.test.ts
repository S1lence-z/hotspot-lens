import * as assert from 'node:assert/strict';
import * as vscode from 'vscode';

suite('extension', () => {
	test('activates and registers its command', async () => {
		const extension = vscode.extensions.all.find(({ id }) => id.endsWith('.hotspot-lens'));
		assert.ok(extension);
		await extension.activate();
		assert.ok((await vscode.commands.getCommands(true)).includes('hotspotLens.analyze'));
	});
});
