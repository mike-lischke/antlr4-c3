# Rules for All AI Agents

These rules apply to every AI model or automation working in this repository, independent of the tool. Read them before the first command.

## The machine belongs to its owner

- Work exclusively inside this repository's folder. Every file an agent reads, creates, changes or deletes lives there — temporary files, backups and scratch data included. Paths outside the repository, the system temp directory among them, need the user's explicit permission for that case; a task alone is not such a permission.
- Change nothing on this computer without explicit permission from the user. That includes environment variables of a running shell (`export`, assigning `PATH`), dotfiles such as `~/.zshrc`, global tool configuration, package installations, `sudo` and anything outside this repository.
- Reading files and printing information is always allowed. Writing files inside the repository is the normal case; everything beyond that needs a request from the user.
- Announce every step that does more than reading or editing files in the repository — builds, package installations, parser generation, benchmarks, network calls with side effects — and run it only when asked.
- Pass environment variables per invocation (`VAR=… command`) instead of exporting them for the session.
- Never name a variable `path` or `PATH` in zsh. Both are bound to the `PATH` array, so `for path in …` empties `PATH` for the rest of the shell session.
- Use Node.js and TypeScript for tooling: `tsx`, Vitest, `esbuild`, `antlr-ng` and the `npm` scripts of this repository. Do not use python, perl, sed or awk for logic or file editing.
- Create files with `create` and change them with `edit`; a full rewrite replaces the previous content with `edit` instead of deleting and recreating the file. Never delete or move a file or folder with a shell command (`rm`, `mv`) and never write file content through redirection or heredocs — the IDE's language services cannot follow that, so diagnostics go stale. Creating the parent folder of a new file with `mkdir -p` is fine.

## What this repository is

`antlr4-c3` is a grammar-agnostic code completion engine for ANTLR4 and antlr-ng based parsers, written in TypeScript and published as an ESM/CJS bundle plus declaration files. It contains the completion core (`CodeCompletionCore`), a small symbol table with a symbol/type hierarchy (`SymbolTable`, `BaseSymbol`, `ScopedSymbol`, …), and ports of the core to C#, C++ and Dart in `ports/`. The Java port is maintained in its own repository at [Strumenta/antlr4-c3-java](https://github.com/Strumenta/antlr4-c3-java).

## The TypeScript implementation is the reference

The `ports/` folders are independent re-implementations. Their reference for behavior and API shape is the TypeScript implementation; individual ports add capabilities (for example cancellation or extra candidate information), but they do not redefine what C3 returns.

- Completion results (candidate tokens and rules, follow token chains, rule stacks), error behavior and public member names must stay stable. A behavioral difference is a bug, not design freedom.
- The package is consumed by editors and language servers. Renaming, removing or re-typing a public member exported from `index.ts` is a breaking API change: propose it, explain the impact and wait for approval.
- Do not touch `ports/` as a side effect of a TypeScript change. The ports have their own build systems (CMake, .NET, Dart) and their own CI workflows; changing them needs an explicit request.

## Performance

Code completion runs on every keystroke inside an editor, so the ATN walk is on a hot path:

- `CodeCompletionCore` visits the parser ATN over every path instead of predicting a single alternative. Follow sets are cached statically per parser class (`followSetsByATN`, keyed by `parser.constructor.name`), and `shortcutMap` avoids re-walking rules that already produced the same end positions.
- Never accept a performance regression and never assume a change is free because it looks small. When several correct implementations exist, take the fastest one — even if it is longer or less elegant. Priorities: correctness and stable candidates, then speed, then readability and bundle size.
- Do not add allocations, boxing, closures or repeated lookups per visited ATN state, and never break the follow-set cache (for example by keying it on code instead of the parser class).
- There is no benchmark script in this repository. When a change touches the walk, compare before and after with a focused timing on the same machine (for example the CPP14 completion case) and state the method in the report.

## Generated code

Generated sources are never edited by hand. They live in `tests/generated/` and in the `.antlr` scratch folders, are gitignored (the generated parsers were removed from the repository for exactly this reason) and are recreated with `npm run generate`. Change the grammar (`tests/CPP14.g4`, `tests/Expr.g4`, `tests/Whitebox.g4`) and regenerate. ESLint ignores `**/generated/*`.

## Quality gates

- `npm run check` (native TypeScript 7 over `src` and `tests`), `npm run test` and `npm run build` (declarations plus ESM/CJS bundles) must pass; run them after changes.
- Type checks and declaration emit use the native TypeScript 7 compiler through `npm run tsc:native`. The `typescript` package stays on the 6.x line because `typescript-eslint` and editors consume its API; do not switch the scripts back to `tsc`.
- The specs import generated parsers from `tests/generated/`, which is not committed. Run `npm run generate` first when that folder is missing or stale.
- `npm run eslint` currently reports a pre-existing backlog of findings in `src/` (unused `eslint-disable` directives and rule violations in old code), and `eslint .` also parses the gitignored `lib/` build output when it exists. Lint the files you changed (`npx eslint <files>`) and do not make the result worse: fix findings in code you touch, do not add new `eslint-disable` comments, and never weaken rules to make a gate pass.
- CI (`.github/workflows/nodejs.yml`) runs `npm ci` and `npm run prepublishOnly`, which is `build`, `generate` and `test` in that order, on Node 24 and 26. A change must survive that sequence from a clean checkout.

## Project conventions

The coding conventions of this repository live in [.github/copilot-instructions.md](.github/copilot-instructions.md). They bind every agent, not only GitHub Copilot.

The reasoning behind the structural decisions (packaging, generated parsers, ports, performance, agent rules) is recorded in [docs/adr/](docs/adr/README.md). Read the relevant record before you change one of those areas, and add a new one when you make a decision that later work should not silently undo.

## Language

Source code, comments, documentation and commit messages are written in English. Reply to the user in the language they write in.

## Documentation

`readme.md` and `release-notes.md` change only when the user asks for it or when a release is prepared. Refactorings, tests and internal fixes need no documentation change.

Markdown files are written without hard line breaks: every paragraph, heading and list item is a single line, no matter how long. Only tables and code blocks keep their own line structure.

## Commits

- Commit only when the user asks for it. A finished task or a green test run is no reason to commit.
- Show the commit message and wait for approval before committing, even when the user did not ask to review it.
- Use present tense, imperative mood, in English ("Fix follow set cache lookup", not "Fixed …" or "Fixes …").
