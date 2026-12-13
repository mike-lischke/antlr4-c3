---
name: fix-all
description: 'Use when: the user says "fix all errors", "make everything green", "run all checks", "fix everything", or "green build". Runs the project pipeline — type check, build, lint, unit tests — fixing errors at each stage before moving to the next.'
---

# Fix All — Project Pipeline

Run the stages in order. Do not move on until the current stage meets its goal. Fix the cause; do not hide problems behind suppressions, disabled rules or skipped tests.

## Stage 1: Type check (`npm run check`)

- Runs the native TypeScript 7 compiler over both projects: `src` with `tsconfig.json` and `tests` with `tests/tsconfig.json`, both with `--noEmit`.
- Common causes: missing `.js` extension in `src` imports, nullable members accessed without a check, uninitialized class fields (strict property initialization), wrong generic parameters, unused imports.
- Generated parsers in `tests/generated/` are gitignored; if the folder is missing, run `npm run generate` instead of "fixing" the errors. Never edit generated code.
- Do not "fix" errors by widening types to `any` or by adding `@ts-ignore`. If a suppression seems necessary, stop and ask the user.
- Re-run until zero errors.

## Stage 2: Build (`npm run build`)

- Runs `tsc:native` (declarations into `lib/`, `src` plus `index.ts`) and then esbuild twice for `lib/index.mjs` and `lib/index.cjs`.
- Typical failures: import resolution, declaration emit problems, bundler configuration.
- Re-run until the build succeeds.

## Stage 3: Lint (changed files)

- The repository has a pre-existing ESLint backlog in `src/` (rule violations and unused `eslint-disable` directives), and `eslint .` also parses the gitignored `lib/` output when a build exists. Do not try to clear that backlog as part of a fix run, and never "fix" it by disabling rules or extending the ignore list.
- Lint the files you changed: `npx eslint <files>`. Fix every finding in those files. Leave pre-existing findings in untouched files alone unless your change caused them.
- Respect `eslint.config.mjs`: 120 columns, double quotes, 4 spaces, braces on every block, blank line before `return`, block-bodied arrow functions, member ordering, explicit accessibility, JSDoc on public members without types.
- `npx eslint --fix <changed files>` is safe for formatting-only issues, but review the result; re-run until the changed files are clean.

## Stage 4: Unit tests (`npm run test`)

- The specs import parsers from `tests/generated/`, which is gitignored. If the folder is missing or a grammar changed, run `npm run generate` first (it runs the pinned `antlr-ng` and rewrites the generated folder).
- Fix failures one at a time. If a test fails because of a genuine behavior change, decide explicitly whether the implementation or the expectation is wrong; fix the implementation when it is a bug and update the expectation only when the new behavior is correct.
- Use `it.only` inside the affected spec while debugging, then remove it.
- Remember `isolate: false`: modules and static state are shared between spec files (notably `CodeCompletionCore.followSetsByATN`), so a new failure elsewhere in the suite may be state leakage from your change.
- Re-run until all tests pass and nothing is skipped without a documented reason.

## Final report

Report:
- What was broken per stage and what you changed.
- Any files that needed non-obvious changes, with the reason.
- Pre-existing findings you deliberately did not touch, and anything you could not fix, with the reason.

Do not touch `ports/` or run the port builds (Maven, CMake, .NET, Dart) as part of this skill. Ask the user first.
