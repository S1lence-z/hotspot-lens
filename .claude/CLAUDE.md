# Hotspot Lens

VS Code extension. TypeScript, npm, esbuild; no runtime dependencies. Behavior: [docs/TODO.md](../docs/TODO.md).

- `src/git/` runs git and parses its output; `src/analysis/` depends on it and computes both panels (entry: `analyze.ts`). **No `vscode` imports in either**, so they run in plain mocha.
- `src/extension.ts` and `src/views/` hold everything that touches `vscode`.

## Commands

- `npm install`: worktree setup
- `npm run compile`: typecheck, lint, bundle
- `npm run test:unit`: plain mocha
- `npm run test:integration`: downloads VS Code, needs a display
- `npm test`: both

## Commit scopes

`build`, `core` (git, parsing, analysis), `ui` (extension, views)
