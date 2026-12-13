# 0006 — Run the native TypeScript 7 compiler side by side with the 6.x API

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Type checks and declaration emit should be as fast as possible, and the repository wants them on every change. TypeScript 7 ships a native compiler that is dramatically faster, but the tooling ecosystem — most notably `typescript-eslint` and the editor language service — still consumes the TypeScript API of the 6.x line. Installing only TypeScript 7 breaks the linter; installing only 6.x gives up the fast compiler.

The `antlr4ng` sibling project solved the same problem with two packages, and the c3 sources are consumed together with that runtime, so both repositories should build the same way.

## Decision

Install both compilers as dev dependencies:

```jsonc
"typescript": "6.0.3",                     // API for typescript-eslint and editors
"typescript-native": "npm:typescript@7.0.2", // the tsc used by the npm scripts
```

- `tsc:native` runs the compiler from the alias: `node ./node_modules/typescript-native/bin/tsc`.
- `build` uses `tsc:native` for the declaration emit and then esbuild for the bundles.
- `check` runs `tsc:native` over both projects (`tsconfig.json` and `tests/tsconfig.json`) with `--noEmit`.

TypeScript 7 removed options this repository used, so the configuration is adapted rather than pinned back:

- `allowSyntheticDefaultImports` is gone; `esModuleInterop: true` covers the import interop.
- `moduleResolution: "node"` (node10) is gone for the tests. They use `moduleResolution: "bundler"` with `module: "ESNext"`, which keeps the extensionless imports that Vitest resolves and matches how the specs are actually loaded.
- Strict property initialization is enforced even without `strict`, so class fields are initialized or assigned through their constructor (`FollowSetWithPath`, `FollowSetsHolder`, `CodeCompletionCore.tokens`/`precedenceStack`).

## Consequences

- `npm run check` and `npm run build` are fast enough to run before every commit.
- `npx tsc --version` reports the 6.x compiler, because that is the `typescript` package. The native compiler is reached through `typescript-native`; `npm run tsc:native -- --version` is the reliable check.
- The executed JavaScript is still the esbuild output, so a TypeScript upgrade cannot change runtime behavior or performance.
- `typescript-eslint` 8.75 enables `no-unsafe-class-instance-assignment` in its strict config, so the ATN walk narrows rule, predicate and precedence transitions with `instanceof` instead of class casts. Semantics are unchanged; a `RuleTransition` whose target is not a `RuleStartState` now throws a descriptive error instead of being trusted.
- The alias is upgraded deliberately: bumping one compiler without the other is a two-line change, not an accident of `npm update`. Node 24/26 in CI and the Vitest 5 line are required by the same toolchain generation.

## Alternatives

- **Plain `typescript@7`.** Breaks `typescript-eslint`, which needs the TypeScript <7 API.
- **Stay on TypeScript 6 and accept slower checks.** The gates are meant to be run often; the native compiler is what makes that practical.
