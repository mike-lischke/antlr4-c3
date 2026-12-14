# 0008 — The browser demo lives in the repository and deploys to GitHub Pages

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Issue #1 asks for a way to try code completion online. There is no website dedicated to this package, and the antlr-ng website only has a placeholder playground that waits for the grammar tool to run in a browser. At the same time, antlr4-c3 and its runtime are browser ready: the engine is plain JavaScript over an already generated parser, so a demo only needs a parser that was generated at build time.

## Decision

- The demo is a small Vite application in `demo/`, built from `demo/index.html` and `demo/src/main.ts` with plain DOM code and no framework.
- `npm run demo:generate` creates the Expr parser from `tests/Expr.g4` into the gitignored `demo/generated/`. `npm run demo:build` runs the generation, type checks the demo with the native compiler and produces `demo/dist/`; `npm run demo:dev` starts the Vite dev server for local work.
- The demo imports `CodeCompletionCore` directly from `src/`, so it always reflects the current source instead of a published version.
- `.github/workflows/pages.yml` builds the demo on Node 24 and deploys `demo/dist/` as a GitHub Pages artifact for `https://mike-lischke.github.io/antlr4-c3/`. No branch and no `docs/` folder is used for the site.
- The demo covers what the engine distinguishes: token candidates with their follow chains and rule candidates with their call stacks, plus the `ignoredTokens`, `preferredRules` and `translateRulesTopDown` options.

## Consequences

- The demo lives next to the code it demonstrates, is versioned with it and needs no own domain or hosting. The Pages site has to be enabled once in the repository settings with "GitHub Actions" as the source.
- Grammar editing in the browser is out of scope: it would require antlr-ng to run in the browser, which is the open issue of the antlr-ng playground. The demo therefore ships one prepared grammar.
- The demo must keep building when the package API changes, which `pages.yml` only checks on changes under `demo/`, `src/`, `tests/Expr.g4` or the package files. A breaking API change that misses those paths is caught by the type check in `demo:build` only when the demo is rebuilt.
- Generated parsers and the build output stay out of git (`.gitignore`) and out of the published package (`.npmignore`); ESLint ignores `demo/dist/` and `**/generated/*`.

## Alternatives

- **A page on the antlr-ng website.** Would fit the umbrella brand, but the demo would live in another repository and be released separately from the code it demonstrates. It can still be linked or embedded later.
- **StackBlitz or CodeSandbox.** Fastest to set up, but the demo would depend on an external service and its template would drift from the repository.
- **Compile grammars in the browser.** The most powerful demo, but it needs antlr-ng to run in a browser and is tracked separately.
