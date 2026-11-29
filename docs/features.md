# Features in detail

Hotspot Lens reads the git history of the first workspace folder and shows it in four panels in its own Activity Bar tab, plus a Settings panel.

## What is analyzed

- Commits from the last 6 months by default (Settings → History), without merge commits.
- Only files that still exist. Binary files and lockfiles (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`, `Cargo.lock`, `go.sum` and similar) are left out.
- Files matching **Hide everywhere** are left out of every panel.

The analysis runs when VS Code starts, when you press the refresh button, and when the history or Hide everywhere changes.

## Hotspots

Each file gets a score: **changes × lines**, the number of commits that touched it times its current length. The top 20 are shown:

`48 changes · 2310 lines changed · 920 lines · 3 days ago`

That is: 48 commits touched it, they added and deleted 2310 lines in total, it has 920 lines now, and it last changed 3 days ago.

- Sort by score, changes, lines changed or file length with the sort button.
- Test files are hidden here by default (**Hide from Hotspots**), but still appear in the other panels, so a test you forgot to update is noticed.

## Folder Hotspots

The same ranking for folders, top 20. A folder sums the files directly in it, so `src` and `src/git` are ranked separately. A commit that touches several files of a folder counts once. Open a folder to see its files.

A folder can rank high even when none of its files is in the top 20 of Hotspots, because many medium files add up.

## Changes Together

For the open file: the top 5 files that changed in the same commits at least twice.

`34× (71 %)` means 34 shared commits, which is 71 % of the open file's commits. Files that keep changing together often depend on each other, even across modules.

## Missed Companions

Files you haven't edited that usually change with files you have edited, according to `git status`. A file is listed when it was in at least **50 %** and at least **5** of an edited file's commits (Settings → Missed companions from). Top 10.

`71 % · with Order.ts (+1)` names the edited file with the strongest link; `+1` means one more edited file points to it too.

The panel updates when you save, when the VS Code window gets focus, and on refresh.

## Tree or list

Hotspots, Changes Together and Missed Companions show files in a folder tree by default, like the Explorer, so links between modules stand out. The button in each panel's title bar switches to a flat list.

## Settings

Click a row in the Settings panel to change it. Values are saved to your user settings, or to the workspace if already set there. They are normal VS Code settings:

| Setting | Default | Meaning |
| --- | --- | --- |
| `hotspotLens.days` | `182` | Days of history to analyze |
| `hotspotLens.exclude` | none | Glob patterns hidden from every panel |
| `hotspotLens.excludeFromHotspots` | test files | Glob patterns hidden from Hotspots and Folder Hotspots |
| `hotspotLens.sortBy` | `score` | `score`, `commits`, `changedLines` or `lines` |
| `hotspotLens.viewAs` | `tree` | `tree` or `list` |
| `hotspotLens.missedMinPercent` | `50` | Missed Companions: minimum share of an edited file's commits |
| `hotspotLens.missedMinCommits` | `5` | Missed Companions: minimum shared commits |

Patterns are relative to the repository root, such as `**/generated/**`. A pattern can't start with `!`.

## Limits

- It's a heuristic, not proof: a big, busy file can be fine, and files can change together by coincidence.
- Only the first workspace folder is analyzed.
- A renamed file's history starts over at the rename.
- After a commit, Hotspots updates on refresh.

## Background

Built for the NSWI126 course at Charles University; see the [specification](nswi126-tool-extension-specs.pdf).
