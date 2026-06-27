# Contributing

Thanks for your interest in improving Spacetime SQL! This guide covers the setup, workflow, and
conventions used in this project.

## Getting set up

```bash
bun install
bun dev            # Vite dev server (:5173) + the CLI server (:4000)
```

You'll need [Bun](https://bun.sh) 1.3+, the [`spacetime`](https://spacetimedb.com/install) CLI, and a
running SpacetimeDB instance (`spacetime start`).

## Scripts

```bash
bun test           # unit tests (bun:test)
bun run typecheck  # tsc --noEmit
bun run lint       # Biome lint
bun run format     # Biome format (writes)
bun run check      # Biome lint + format (writes)
bun run build      # type-check + production build
```

Please make sure `bun run check`, `bun run typecheck`, and `bun test` all pass before opening a PR.

## Project structure

```
src/
├── domain/          entities + port interfaces — no framework imports
├── application/     use cases that orchestrate the domain through ports
├── infrastructure/  adapters that implement the ports (SpacetimeDB HTTP, CLI, storage)
├── presentation/    React UI (shadcn/ui), hooks, and state
└── libs/utils/      shared, tested utilities
server/              Bun server that serves the app and runs the spacetime CLI
```

## Architecture principle

This project follows the **Dependency Inversion Principle**. `domain` and `application` depend only
on abstractions (interfaces), never on concrete implementations such as the SpacetimeDB SDK/HTTP API,
the CLI, or React. Dependencies point inward — keep infrastructure details out of the core.

## Code style

- TypeScript everywhere; keep code typed and concise.
- Prefer flat control flow with early returns over nested `if`/`else`.
- Prefer array methods (`map`, `filter`, `reduce`) over imperative loops.
- Favor self-explanatory code over comments.
- Don't duplicate logic; extract shared helpers into `src/libs/utils/`.
- Formatting and linting are enforced by [Biome](https://biomejs.dev/) — run `bun run check`.

### Naming

| Kind | Convention | Example |
| --- | --- | --- |
| Files | kebab-case | `execute-query.use-case.ts` |
| Types/Classes | PascalCase (generics prefixed `T`) | `TQueryResult`, `HttpSqlGateway` |
| Constants | UPPER_SNAKE_CASE | `CLI_COMMANDS` |

Imports use the `@/` alias for `src/` (e.g. `@/domain/connection/connection`).

## Tests

Unit tests live next to the code as `*.test.ts`. Cover utilities, gateways (with a mocked `fetch`),
and use cases (with fake gateways). Run them with `bun test`.

## Commits & pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`,
  `chore:`, `refactor:`, `test:`).
- Keep each PR focused and describe what changed and why.
- Make sure the checks above pass.

Happy hacking! 🚀
