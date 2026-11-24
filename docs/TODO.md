# Hotspot Lens – implementation plan

Binding spec: [nswi126-tool-extension-specs.pdf](nswi126-tool-extension-specs.pdf). Deadline: September 2027.

## How it works

- **History:** `git -C <root> log --since="<months> months ago" --no-renames --no-merges --numstat -z --format=tformat:<commit marker>`.
  - `<root>` comes from `git rev-parse --show-toplevel`, run in the first workspace folder.
- **Filters**, applied after parsing:
  - Drop paths that no longer exist on disk.
  - Drop binaries (numstat `-`).
  - Drop lockfiles: `package-lock.json`, `npm-shrinkwrap.json`, `yarn.lock`, `pnpm-lock.yaml`, `Cargo.lock`, `poetry.lock`, `composer.lock`, `Gemfile.lock`, `go.sum`.
- **Hotspot score** = commits touching the file × lines in the current file. Show the top 20, labelled `48 changes · 920 lines`.
- **Changes Together**, for the active file:
  - For every commit that touched the active file, count the other files in it.
  - Keep files with ≥ 2 shared commits and show the top 5 by count (ties broken by path).
  - Label: `34× (71 %)`, where % = shared ÷ commits of the active file.
  - Computed per active file from a file → commits index, so large commits don't blow up into all pairs.
- **Runs** on startup (`onStartupFinished`), on `Hotspot Lens: Analyze`, and when `hotspotLens.months` changes.

## Manual check

- [ ] F5 on a real repo with ≥ 6 months of history: compare the top hotspots against `git log --since=... --no-merges --no-renames --name-only` counts done by hand.
- [ ] Open a non-git folder: the welcome message shows.
- [ ] Change `hotspotLens.months`: the panels update.

## Publish

- [ ] README: what it shows, the setting, limits (a heuristic; first folder only; renames reset history).
- [ ] Marketplace fields: `publisher`, `repository`, 128×128 PNG icon, LICENSE (your choice of license).
- [ ] Create a publisher and token, then `npx @vscode/vsce publish`.
