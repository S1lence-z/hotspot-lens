# Hotspot Lens – implementation plan

Binding spec: [nswi126-tool-extension-specs.pdf](nswi126-tool-extension-specs.pdf). Deadline: September 2027.

## How it works

- **History:** `git -C <root> log --since="<months> months ago" --no-renames --no-merges --numstat -z --format=<commit marker>`.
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

## 1. Setup

- [ ] Create the GitHub repo.
- [ ] `yo code`: New Extension (TypeScript), npm, esbuild. Name `hotspot-lens`.
- [ ] Project `CLAUDE.md`: stack, commands (`npm run compile`, `npm test`), commit scopes.

## 2. Git + parsing (no `vscode` imports)

- [ ] `src/git.ts`: find the repo root and run `git log` via `child_process.execFile`. Typed errors: no git / not a repo.
- [ ] `src/parse.ts`: turn log output into `Commit[]` (`{ files: { path, binary }[] }`).
- [ ] Unit tests (plain mocha in Node): empty output, a single commit, spaces and Unicode in paths, binaries, a commit with no files.

## 3. Analysis (no `vscode` imports)

- [ ] `src/analysis.ts`:
  - `filterCommits` (existing files, binaries, lockfiles).
  - `countLines(path)`.
  - `hotspots(commits, lines, 20)`.
  - `buildIndex(commits)`.
  - `changesTogether(index, file, 5)`.
- [ ] Unit tests: score order, top-N cut, ≥ 2 threshold, % calculation, tie order, file missing from history → empty.

## 4. VS Code wiring

- [ ] `package.json` contributes:
  - an Activity Bar container `hotspotLens` with an SVG icon, holding views `hotspotLens.hotspots` and `hotspotLens.changesTogether`;
  - the command `hotspotLens.analyze`;
  - the setting `hotspotLens.months` (number, default 6, minimum 1);
  - `viewsWelcome` for the no-repo and no-history states.
- [ ] `src/views/hotspotsView.ts`: a `TreeDataProvider`; clicking an item runs `vscode.open`.
- [ ] `src/views/changesTogetherView.ts`: a `TreeDataProvider`, refreshed on `onDidChangeActiveTextEditor`; clicking an item opens the file.
- [ ] `src/extension.ts`: activate, run the analysis, register the command, re-run on `onDidChangeConfiguration`. Set the context key used by `viewsWelcome`.
- [ ] Integration test (`@vscode/test-cli`): the extension activates and the command is registered.

## 5. Manual check

- [ ] F5 on a real repo with ≥ 6 months of history: compare the top hotspots against `git log --since=... --name-only` counts done by hand.
- [ ] Open a non-git folder: the welcome message shows.
- [ ] Change `hotspotLens.months`: the panels update.

## 6. Publish

- [ ] README: what it shows, the setting, limits (a heuristic; first folder only; renames reset history).
- [ ] Marketplace fields: `publisher`, `repository`, 128×128 PNG icon, LICENSE (your choice of license).
- [ ] Create a publisher and token, then `npx @vscode/vsce publish`.
