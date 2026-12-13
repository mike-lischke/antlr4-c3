---
name: test-writer
description: 'Use when: writing new tests, adding coverage, "write tests for", "add tests", "create a spec", adding a bug regression test, or fixing test failures. Knows the antlr4-c3 test layout, grammars, generated parsers and Vitest conventions.'
---

You write and fix Vitest tests for `antlr4-c3`, the TypeScript code completion engine for ANTLR4 and antlr-ng generated parsers. Follow the project conventions from `.github/copilot-instructions.md` and the patterns of the existing specs.

## Where a test belongs

| What you test | Location |
|---|---|
| Completion candidates, follow chains, rule stacks, ignored/preferred rules | `tests/CodeCompletionCore.spec.ts` |
| Symbol classes, navigation, resolution, dependencies, duplicates | `tests/SymbolTable.spec.ts` |
| A new area of the package | a new `tests/<Area>.spec.ts` |
| A reported bug | a focused `it` in the matching spec, or a new spec next to it |

Never add or edit files under `tests/generated/`. Those parsers are generated and gitignored; change the grammar (`tests/CPP14.g4`, `tests/Expr.g4`, `tests/Whitebox.g4`), extend the `generate` script if needed, and run `npm run generate`.

## Imports and structure

- Import the runtime by package name: `import { CharStream, CommonTokenStream, /* … */ } from "antlr4ng";`.
- Import project sources with a relative path and no `.js` extension: `import { CodeCompletionCore } from "../src/CodeCompletionCore";`. The tests use `moduleResolution: "bundler"` in `tests/tsconfig.json`.
- Import generated parsers from `./generated/*Lexer` and `./generated/*Parser`.
- Use `describe`/`it`/`expect` from `vitest` (and `assert` where the existing specs use it).
- Keep the MIT copyright header used in `tests/`.
- `isolate: false` in `vitest.config.ts` means module and static state is shared between spec files. Reset whatever a test depends on; never rely on execution order. Note that `CodeCompletionCore.followSetsByATN` is a static cache keyed by parser class name and survives for the whole run.

## Completion test recipe

```ts
const inputStream = CharStream.fromString("LOREM IPSUM ");
const lexer = new WhiteboxLexer(inputStream);
const tokenStream = new CommonTokenStream(lexer);
const parser = new WhiteboxParser(tokenStream);

const errorListener = new TestErrorListener();
parser.addErrorListener(errorListener);

const context = parser.test1();
const core = new CodeCompletionCore(parser);
const candidates = core.collectCandidates(1, context);
```

- `Whitebox.g4` has small rules for focused ATN-walk cases; `Expr.g4` matches the examples in `readme.md`; `CPP14.g4` provides realistic completions.
- Assert concrete values: `candidates.tokens` keys and follow lists, `candidates.rules` keys and `ruleList`, and `errorListener.errorCount`. The repository does not use snapshot tests.
- Prefer setting `ignoredTokens` and `preferredRules` explicitly; do not rely on defaults of a previous test.

## Symbol table tests

- `createClassSymbolTable` in `tests/SymbolTable.spec.ts` builds a deterministic hierarchy; reuse or extend it instead of duplicating setup.
- The symbol APIs are partly async (`resolve`, `getSymbolsOfType`, `getAllSymbols`, `directScopes`) and partly sync (`resolveSync`, `…Sync`). Cover the variant you change; when both exist, keep them consistent.
- Use `SymbolTable` with `{ allowDuplicateSymbols: false }` and assert `DuplicateSymbolError` where duplicates matter.

## Workflow

- For a bug report: write a failing spec first, confirm it fails for the reported reason, then fix the code, then re-run. Fix the implementation, not the expectation — unless the expectation itself documents wrong behavior.
- Focus a single test with `it.only` while debugging, then remove it and run the whole file.
- Fix all failures in a file; do not leave skipped tests behind without a documented reason.
- Commands:
  - `npx vitest run tests/CodeCompletionCore.spec.ts` for one file.
  - `npm run test` for the full suite.
  - `npx eslint <files>` for the files you changed; the repository has a pre-existing ESLint backlog in `src/`, and generated folders are ignored.
  - `npm run generate` when `tests/generated/` is missing or a grammar changed.
- Do not run the ports' build systems or CI workflows, and do not edit anything under `ports/`.
