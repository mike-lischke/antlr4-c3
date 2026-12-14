# 0007 — Candidate collection can be cancelled

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

A completion run walks the ATN over every path and can take noticeable time for large grammars, long inputs or an unlucky caret position. An editor may lose interest in a result because the user typed on, so the walk must be abortable. The C++ port already offers this feature (a timeout and an external cancel flag, both reported through a `cancelled` flag in the result), while the TypeScript implementation is the reference the other ports follow.

## Decision

- `collectCandidates()` keeps its existing parameters and gains an optional third one: `ICollectCandidatesOptions` with `timeout` (milliseconds, non-positive means no timeout) and `cancel` (an `AbortSignal`). The addition is source compatible.
- `CandidatesCollection` gains `isCancelled`. A cancelled or timed out run returns whatever was collected up to that point and sets the flag; callers can still show partial results and know they are incomplete.
- The walk follows the C++ port: the abort state is checked at the start of every `processRule()` (signal and timeout), at every state of the rule pipeline (signal), and in batches of 128 pipeline states for the timeout, so the clock lookup stays out of the per-state path. Token collection before the walk also polls cancellation and the timeout while fetching tokens through the caret. Abandoned runs discard their results, and a nested rule that aborts unwinds the whole walk.
- The cancellation state is reset per `collectCandidates()` call. The debug output marks a cancelled run with `*** TIMED OUT ***`, matching the C++ port.
- A `TreeWalker`-style throw is not used: cancellation is a normal outcome with partial data, not an error.

## Consequences

- JavaScript is single threaded, so a signal can only change during a synchronous run when it is aborted from within the walk (for example by a semantic predicate) or was already aborted. The timeout is the feature that bounds a long run.
- Every visited state pays one field read and one optional chain check; the timeout check, which reads the monotonic clock, runs only at rule boundaries and at batched state boundaries.
- The result object is a snapshot for every call, so a cancelled collection cannot be overwritten by a later run.
- The C# and Dart ports in this repository, and the externally maintained Java port, may adopt the same option shape later; `isCancelled` and the semantics of partial results are the contract to mirror.

## Alternatives

- **A custom token object (`{ isCancelled: boolean }`).** Closer to the C++ flag, but `AbortSignal` is the platform standard and composes with `AbortController`.
- **Check the timeout for every state.** Uniform but costs a clock read per visited ATN state; rule boundaries plus batched checks in the pipeline loop bound the delay without paying the clock read for every state.
- **Throw an exception to abort.** Loses the partial candidates and forces every caller into error handling for a normal editor situation.
