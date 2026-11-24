# Hotspot Lens

VS Code extension. TypeScript, npm, esbuild; the only bundled dependency is `picomatch`. Behavior: [docs/TODO.md](../docs/TODO.md).

## Architecture

| Module | Job | May import |
| --- | --- | --- |
| `src/git/` | Runs `git log` and `git status` (`client.ts`), parses them (`parser.ts`, `statusParser.ts`) | nothing |
| `src/analysis/` | Filters, line counts, the three rankings; entry point `analyze.ts` | `git`, `picomatch` |
| `src/settings/` | Reading, checking, saving and editing the settings | `analysis`, `vscode` |
| `src/views/` | The four tree views | `git`, `analysis`, `settings`, `vscode` |
| `src/extension.ts` | Activation, command, setting, panel state | all of the above |

- **`git` and `analysis` never import `vscode`**, so their tests run in plain mocha.
- One folder per module: `models.ts` holds its types, `errors.ts` its errors, `index.ts` is the barrel. Other modules and tests import only from the barrel.
- **`settings/models.ts`, `sanitize.ts` and `labels.ts` don't import `vscode` either.** Unit tests import them directly, because the barrel needs VS Code.
- `analyze` runs git once; sorting and hiding hotspots only re-rank its result.
- `DEFAULT_SETTINGS` must match `package.json` (checked by a unit test).
- `src/test/unit/` mirrors `src/`; `src/test/integration/` runs inside VS Code.
- `State` in `extension.ts` must match the `viewsWelcome` conditions in `package.json`.

## Commands

- `npm install`: setup, needed before the first F5
- `npm run compile`: typecheck, lint, bundle
- `npm run test:unit`: plain mocha
- `npm run test:integration`: downloads VS Code, needs a display
- `npm test`: both

## Commit scopes

`build`, `core` (`git`, `analysis`), `ui` (`extension.ts`, `views`, `settings`)
