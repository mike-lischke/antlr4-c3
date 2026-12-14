# 0005 — Performance of the ATN walk is a first-class concern

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Code completion runs on every keystroke inside an editor or language server. `CodeCompletionCore` cannot use the predictor: it walks the parser ATN over every path and collects follow sets to find all plausible continuations. Follow sets are static per parser class and are cached in `CodeCompletionCore.followSetsByATN` (keyed by `parser.constructor.name`), and `shortcutMap` avoids re-walking a rule that was already processed at the same token position.

## Decision

Order of priorities: **correctness and stable candidates, then speed, then readability and bundle size.**

- Never accept a performance regression. When several correct implementations exist, take the fastest one — even if it is longer or less elegant.
- Hot paths are the ATN walk (`processRule`, `collectFollowSets`, `determineFollowSets`, `translateToRuleIndex`), `IntervalSet` operations and the follow-set cache. Keep them free of per-state allocations, boxing, closures and repeated lookups.
- The cached follow sets must stay independent of per-instance configuration. `ignoredTokens` (and similar options) are applied when candidates are emitted, not while collecting or caching follow sets; otherwise one instance would poison the cache for all others.
- Per-call state (`tokens`, `shortcutMap`, `statesProcessed`, `precedenceStack`) is reset in `collectCandidates()`; nothing may leak from one call or one parser instance into the next.
- There is no benchmark script. When a change touches the walk, measure before and after on the same machine with a focused timing (the CPP14 completion case or a dedicated script) and state the method with the result.

## Consequences

- Some code is intentionally less abstract than it could be (direct ATN/transition access, plain arrays and maps) because it runs per visited state.
- Correctness still wins: a faster variant that changes candidates, rule stacks or error behavior is rejected.
- The C#, C++ and Dart ports mirror this structure, so the cost model is the same in all four in-repository implementations.

## Alternatives

- **Optimize later, design for beauty first.** The walk is hard to change once the ports mirror it, and "later" never comes with a measurable baseline.
- **Cache per instance.** Would rebuild the follow sets for every keystroke and lose the benefit of the static cache.
- **Rely on the JIT to fix hot-path cost.** It cannot remove allocations or redundant work inside a single call.
