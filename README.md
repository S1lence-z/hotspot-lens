# Hotspot Lens

A VS Code extension that shows which files in a git repo are risky to change, and which files usually change together with the one you're editing.

> **Status:** in development. Nothing is implemented yet. See [docs/TODO.md](docs/TODO.md).

## Planned features

- **Hotspots panel:** the top 20 files by `commits × lines`. Click a file to open it.
- **Changes Together panel:** the top 5 files that most often changed in the same commits as the open file.
- **`Hotspot Lens: Analyze`:** a command that re-runs the analysis.
- **`hotspotLens.months`:** a setting for how many months of history to analyze (default 6).

## Limits

- It's a heuristic, not proof: a big, often-changed file can be fine, and files can change together by coincidence.
- Only the first workspace folder is analyzed.
- A renamed file's history starts over at the rename.

## Docs

- [Spec](docs/nswi126-tool-extension-specs.pdf)
- [Implementation plan](docs/TODO.md)
