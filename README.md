# Hotspot Lens

A VS Code extension that shows which files in a git repo are risky to change, and which files usually change together with the one you're editing.

> **Status:** implemented, not yet tested by hand or published. See [docs/TODO.md](docs/TODO.md).

## Features

- **Hotspots:** the top 20 files by `commits × lines`, or sorted by changes, lines changed or file length. Each row says when the file last changed.
- **Folder Hotspots:** the same ranking for folders; open one to see its files.
- **Changes Together:** the top 5 files that most often changed in the same commits as the open file.
- **Missed Companions:** unedited files that usually change with the ones you've edited.
- **Settings:** the history period, sort order, thresholds and exclude patterns. Click a row to change it.
- **Refresh button** and **`Hotspot Lens: Analyze`:** re-run the analysis.

Click a file in any panel to open it. The panels show files as a folder tree or as a flat list. Test files are hidden from Hotspots by default.

## Limits

- It's a heuristic, not proof: a big, often-changed file can be fine, and files can change together by coincidence.
- Only the first workspace folder is analyzed.
- A renamed file's history starts over at the rename.
- New commits show up after a refresh.

## Development

Run `npm install`, open the folder in VS Code and press F5. `npm run test:unit` runs the unit tests.

## Docs

- [Spec](docs/nswi126-tool-extension-specs.pdf)
- [Implementation plan](docs/TODO.md)
