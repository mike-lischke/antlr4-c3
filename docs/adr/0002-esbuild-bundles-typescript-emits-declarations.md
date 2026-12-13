# 0002 — Bundle with esbuild, emit declarations with tsc

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

The package has to be consumable from ESM and CommonJS projects and runs in Node.js and browsers. It builds on the `antlr4ng` runtime, which the consumer already has installed. Two tools are available: `tsc` (type checking, declaration emit) and `esbuild` (bundling, transpiling).

## Decision

- `tsc` — the native TypeScript 7 compiler, see [0006](0006-native-typescript-7-side-by-side.md) — runs with `emitDeclarationOnly: true`, `outDir: "lib"`, `rootDir: "."` and produces only the `.d.ts` files for `index.ts` and `src/`.
- `esbuild` bundles `index.ts` twice: `lib/index.mjs` (ESM) and `lib/index.cjs` (CJS), with `--target=esnext --keep-names --packages=external`.
- `package.json` is `"type": "module"` and exposes the artifacts through `exports` (`types`, `require`, `import`). `antlr4ng` stays a regular dependency and is not bundled.

## Consequences

- The code that actually executes is the esbuild output; `tsc` influences only types and declarations. A TypeScript upgrade alone cannot change runtime behavior or performance.
- `--packages=external` keeps `antlr4ng` out of both bundles, so the package and the generated parser share the runtime instance that the consumer's `node_modules` provides. `package.json` pins that version exactly (`"antlr4ng": "3.0.16"`).
- Tests do not depend on the bundles: the specs import `../src/…` directly and `antlr4ng` from `node_modules`. The build is therefore a packaging check, not a prerequisite for `npm run test`.
- `tests/tsconfig.json` is a separate configuration and is not used by any npm script.

## Alternatives

- **Ship the `tsc` output (one file per module).** Rules out CommonJS consumers without interop shims and produces a deep file tree; the browser use case also prefers a single file.
- **Bundle `antlr4ng` into the artifacts.** Duplicates the runtime: `instanceof` checks and ATN/state identity would compare objects from two copies, and version conflicts would stay invisible.
- **Downlevel to an older target.** The supported Node.js versions and browsers do not need it, and downleveling costs performance.
