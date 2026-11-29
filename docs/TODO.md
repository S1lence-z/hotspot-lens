# Hotspot Lens – implementation plan

Binding spec: [nswi126-tool-extension-specs.pdf](nswi126-tool-extension-specs.pdf). Deadline: September 2027.

## How it works

- **History:** `git -C <root> log --since="<days> days ago" --no-renames --no-merges --numstat -z --format="tformat:<commit marker> %ct"`.
  - `<root>` comes from `git rev-parse --show-toplevel`, run in the first workspace folder.
- **Filters**, applied after parsing:
  - Drop paths that no longer exist on disk.
  - Drop binaries (numstat `-`).
  - Drop lockfiles: `package-lock.json`, `npm-shrinkwrap.json`, `yarn.lock`, `pnpm-lock.yaml`, `Cargo.lock`, `poetry.lock`, `composer.lock`, `Gemfile.lock`, `go.sum`.
  - Drop paths matching `hotspotLens.exclude`. Patterns starting with `!` are ignored in both lists.
- **Hotspot score** = commits touching the file × lines in the current file. Show the top 20, labelled `48 changes · 2310 lines changed · 920 lines · 3 days ago`.
  - The age is that of the newest analyzed commit (committer date).
  - `hotspotLens.sortBy`: score, changes, lines changed (added + deleted) or file length.
  - Paths matching `hotspotLens.excludeFromHotspots` (tests by default) are hidden here only.
- **Folder Hotspots:** the same ranking, sort order and hidden patterns for folders, top 20. A folder counts only the files directly in it, and a commit touching several of them counts once. A row opens to that folder's files.
- **Changes Together**, for the active file:
  - For every commit that touched the active file, count the other files in it.
  - Keep files with ≥ 2 shared commits and show the top 5 by count (ties broken by path).
  - Label: `34× (71 %)`, where % = shared ÷ commits of the active file.
  - Computed per active file from a file → commits index, so large commits don't blow up into all pairs.
- **Missed Companions:** files not listed by `git status` that share ≥ 50 % and ≥ 5 of an edited file's commits (`hotspotLens.missedMinPercent`, `missedMinCommits`). Top 10, one row per file with its strongest reason.
  - Re-read on save, on window focus and after each analysis, but only while the panel is visible; a hidden panel catches up when shown. After a commit made inside VS Code it is stale until one of those.
- **Layout:** `hotspotLens.viewAs` is `tree` (default) or `list`, for all three file panels; each has a toggle button.
  - A tree groups files under their folders. A chain of folders holding nothing else is one row. Folders and files keep the ranking order, so a folder sits where its best file would.
- **Info buttons:** every panel has an ⓘ button in its title bar that explains what it shows (`src/views/about.ts`).
- **Settings panel:** edits the `hotspotLens.*` settings, in the workspace if already set there, else in the user settings.
- **Runs** on startup (`onStartupFinished`), on `Hotspot Lens: Analyze`, and when `hotspotLens.days` or `hotspotLens.exclude` changes.

## Manual check

- [ ] F5 on a real repo with ≥ 6 months of history: compare the top hotspots against `git log --since=... --no-merges --no-renames --name-only` counts done by hand.
- [ ] Open a non-git folder: the welcome message shows.
- [ ] Edit a file with known companions and save: they appear in Missed Companions. Edit and save one: its row goes.
- [ ] Commit, then focus the window or refresh: Missed Companions is up to date.
- [ ] Change every Settings row: the panels update.
- [ ] Sort Hotspots four ways; Folder Hotspots follows.
- [ ] Open a folder in Folder Hotspots: its files and their ages match Hotspots.
- [ ] Click the ⓘ button in each of the five panels.
- [ ] Toggle tree and list in each panel: folders expand, files open, the button icon flips.
- [ ] Add and remove a pattern in both lists.

## Publish

- [ ] README: what it shows, the setting, limits (a heuristic; first folder only; renames reset history).
- [ ] Marketplace fields: `publisher`, `repository`, 128×128 PNG icon, LICENSE (your choice of license).
- [ ] Ship picomatch's MIT license notice (it is bundled into `dist/extension.js`).
- [ ] Create a publisher and token, then `npx @vscode/vsce publish`.
