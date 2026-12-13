---
name: grammar-change
description: 'Use when: the user changed or added an ANTLR grammar, says "I changed the grammar", "regenerate the parsers", or after editing any file matching *.g4 under tests/. Regenerates the test parsers, then verifies with lint and tests.'
---

# Grammar Change Checklist

The test parsers in `tests/generated/` are generated, not committed. After a grammar change they must be regenerated before the specs can see the new rules.

## 1. Locate the affected grammar

| Grammar | Used by |
|---|---|
| `tests/Whitebox.g4` | Focused ATN-walk cases (follow sets, optional tokens, shared follow lists) in `tests/CodeCompletionCore.spec.ts` |
| `tests/Expr.g4` | The expression examples in `readme.md` and the matching completion tests |
| `tests/CPP14.g4` | Realistic C++14 completions; the grammar comes from [grammars-v4](https://github.com/antlr/grammars-v4/blob/master/cpp/CPP14.g4) |

All three are compiled by the `generate` script in `package.json`:

```bash
antlr-ng -Dlanguage=TypeScript tests/CPP14.g4 tests/Expr.g4 tests/Whitebox.g4 -l false -o tests/generated --exact-output-dir
```

## 2. Regenerate

- Run `npm run generate`. The grammar list is hard-coded in the script: a new grammar has to be added there.
- Regeneration writes into `tests/generated/`, which is gitignored. Report to the user that the folder was recreated.
- Never edit files under `tests/generated/` by hand. If the output looks wrong, change the grammar or the generator version, not the generated code.
- The generator is a pinned dev dependency (`antlr-ng`). If its version changed recently, expect broad output churn; mention that instead of chasing it.

## 3. Verify

- `npm run test` — the whole suite. Generated parsers that no longer match renamed or removed rules show up here as compile or runtime errors.
- `npm run eslint` over the whole repository reports a pre-existing backlog in `src/`, so lint the files you touched with `npx eslint <files>`. ESLint ignores `**/generated/*`; findings in hand-written code must be fixed.
- `npm run build` — declarations and bundles; run it when the change also touches `src/`.

## 4. Judge changed expectations carefully

- A completion spec failing after a grammar change is either a real regression or a legitimate expectation change. Decide explicitly and explain the decision to the user.
- The follow-set cache is keyed by parser class name. Regenerating a parser keeps the name, so a running process with stale cache entries is only a problem in long-lived sessions; tests start fresh.

## 5. New tests

- A new grammar or rule normally needs a spec. Add a focused `it` to `tests/CodeCompletionCore.spec.ts` (or a new `tests/<Area>.spec.ts`) that parses input, runs the rule and asserts concrete candidates, follow lists and rule stacks.
- For a bug regression, reproduce the reported completion result in a test that fails without the fix.

## 6. Report

Tell the user:
- Which grammars changed and that `tests/generated/` was regenerated.
- The test, lint and (if run) build results.
- Any expectations that changed and why.
- That `tests/generated/` is not committed, so a clean checkout and CI regenerate it via `npm run prepublishOnly` (`build`, `generate`, `test`).
