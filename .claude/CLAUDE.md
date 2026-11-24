# Hotspot Lens

VS Code extension. TypeScript, npm, esbuild; no runtime dependencies. Behavior: [docs/TODO.md](../docs/TODO.md).

## Architecture

| Module | Job | May import |
| --- | --- | --- |
| `src/git/` | Runs git (`client.ts`), parses its output (`parser.ts`) | nothing |
| `src/analysis/` | Filters, line counts, both rankings; entry point `analyze.ts` | `git` |
| `src/views/` | The two tree views | `analysis`, `vscode` |
| `src/extension.ts` | Activation, command, setting, panel state | all of the above |

- **`git` and `analysis` never import `vscode`**, so their tests run in plain mocha.
- One folder per module: `models.ts` holds its types, `errors.ts` its errors, `index.ts` is the barrel. Other modules and tests import only from the barrel.
- `src/test/unit/` mirrors `src/`; `src/test/integration/` runs inside VS Code.
- `State` in `extension.ts` must match the `viewsWelcome` conditions in `package.json`.

## Commands

- `npm install`: setup, needed before the first F5
- `npm run compile`: typecheck, lint, bundle
- `npm run test:unit`: plain mocha
- `npm run test:integration`: downloads VS Code, needs a display
- `npm test`: both

## Commit scopes

`build`, `core` (`git`, `analysis`), `ui` (`extension.ts`, `views`)
