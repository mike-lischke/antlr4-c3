# 0009 — The Java port lives in its own repository

- **Status:** Accepted
- **Date:** 2026-12-14

## Context

The Java port was originally maintained in this repository under `ports/java`, with its own Maven build and a dedicated CI workflow. In issue #175 the maintainers of [Strumenta/antlr4-c3-java](https://github.com/Strumenta/antlr4-c3-java) took over maintenance of the port and published it to Maven Central as `com.strumenta.antlr4-c3:antlr4-c3-java`, under the same MIT license and with links back to this project.

## Decision

- The Java port sources, the Maven build in `ports/java` and the `maven.yml` workflow are removed from this repository.
- The readme links to the external repository and its Maven Central artifact. Java-specific changes are made there.
- The TypeScript implementation remains the behavioral reference for the external Java port.

## Consequences

- Java changes no longer appear in this repository or its CI.
- The in-repository ports are C#, C++ and Dart, with the `cmake.yml` and `dart.yml` workflows.
- Historical release notes and contributor records may still mention the former in-repository Java port.

## Alternatives

- **Keep a read-only copy.** The duplicate code and CI would still need to be maintained and would obscure which version is canonical.
- **Keep the port and publish from this repository.** This would require maintaining Sonatype and Maven release credentials and ownership of the coordinates, while the new maintainers already own the published artifact.
