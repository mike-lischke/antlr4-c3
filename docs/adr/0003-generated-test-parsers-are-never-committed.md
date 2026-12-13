# 0003 — Generated test parsers are never edited or committed

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

The completion tests need real generated parsers for three grammars (`CPP14.g4`, `Expr.g4`, `Whitebox.g4`). Their output churns with every generator version and does not follow the repository's lint rules. Earlier, the generated parsers were committed; release 3.4.1–3.4.2 removed them for exactly this reason (PR #163, "Remove generated parsers").

## Decision

- Generated output lives in `tests/generated/` (and in `.antlr` scratch folders), is gitignored and is recreated by `npm run generate` with the pinned `antlr-ng` dev dependency.
- The grammar list is part of the `generate` script (`npm run generate` uses `-Dlanguage=TypeScript -l false -o tests/generated --exact-output-dir`).
- ESLint ignores `**/generated/*`, so a finding points at hand-written code, never at a generated parser.
- Nobody edits generated files. A change goes into the grammar (or the generator version), followed by regeneration.

## Consequences

- CI runs `npm run prepublishOnly` (`build`, `generate`, `test`), so a grammar change that breaks generation fails the build instead of hiding in stale output.
- A fresh checkout has no `tests/generated/`; `npm run test` alone fails until `npm run generate` ran. The instructions and skills call this out.
- A generator version bump produces broad output churn that has to be reviewed as a whole, not chased file by file.

## Alternatives

- **Commit the generated parsers.** Enormous diffs on every generator bump, and the files would have to satisfy the lint rules or be excluded one by one.
- **Generate at test time only.** That is close to what happens now; committing the output on top would only add drift.
