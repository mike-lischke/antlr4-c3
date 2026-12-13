# 0004 — The TypeScript implementation is the reference for the ports

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

`ports/` contains independent re-implementations of the completion core in C#, C++, Dart and Java. Each has its own build system (MSBuild, CMake, Dart, Maven), its own tests and its own CI workflow. The Java port documents that the only differences from the TypeScript implementation are Java logging and one additional field in `CandidatesCollection`; the C++ port adds cancellation. The TypeScript package is also the artifact published to npm and consumed by editors and language servers.

## Decision

- The TypeScript implementation and the API exported from `index.ts` are the behavioral reference. The ports mirror the algorithm (`CodeCompletionCore`, follow-set caching, candidate translation) and the public member names.
- Ports may add capabilities of their own (cancellation, extra result information), but they do not redefine what C3 returns for the same grammar, input and caret position.
- The ports are not part of the npm gates and are not built by `npm run build`. A TypeScript change that deliberately alters completion results is described in the change so the port maintainers can follow; updating `ports/` is a separate change that needs an explicit request.

## Consequences

- The TypeScript source is read as the specification. Small, surgical changes that keep the original structure recognizable are preferred over rewrites.
- Public API changes ripple across four ecosystems; renaming or removing an exported member is a breaking change for the npm package and for the ports.
- The npm workflows and the port workflows stay independent, so a broken port build does not block a package release and vice versa.

## Alternatives

- **Treat the ports as equal references.** They are not kept in lockstep and each has its own extensions, so there would be no single answer to "what is correct".
- **Generate all ports from the TypeScript sources.** No such tooling exists, and the ports would still need language-specific code for their builds and tests.
