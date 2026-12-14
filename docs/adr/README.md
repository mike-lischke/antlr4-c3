# Architecture Decision Records

Short records of the decisions that shape this repository. Each file states the context, the decision, its consequences and the alternatives that were considered, so a later change can be judged against the reasoning instead of the outcome.

| ADR | Title |
|---|---|
| [0001](0001-agent-instructions-live-in-the-repository.md) | Agent instructions live in the repository |
| [0002](0002-esbuild-bundles-typescript-emits-declarations.md) | Bundle with esbuild, emit declarations with tsc |
| [0003](0003-generated-test-parsers-are-never-committed.md) | Generated test parsers are never edited or committed |
| [0004](0004-typescript-is-the-reference-for-the-ports.md) | The TypeScript implementation is the reference for the ports |
| [0005](0005-performance-of-the-atn-walk.md) | Performance of the ATN walk is a first-class concern |
| [0006](0006-native-typescript-7-side-by-side.md) | Run the native TypeScript 7 compiler side by side with the 6.x API |
| [0007](0007-candidate-collection-can-be-cancelled.md) | Candidate collection can be cancelled |
| [0008](0008-browser-demo-in-the-repository.md) | The browser demo lives in the repository and deploys to GitHub Pages |
| [0009](0009-java-port-lives-in-its-own-repository.md) | The Java port lives in its own repository |

The operational rules for agents and contributors are in [../../AGENTS.md](../../AGENTS.md) and [../../.github/copilot-instructions.md](../../.github/copilot-instructions.md); the ADRs explain *why* those rules look the way they do.
