---
type: architecture
title: Distribution Architecture
---

# Distribution Architecture

```text
blueprints/codex/ + standards/
  -> bin/cli.js init
  -> target repository AGENTS.md + docs/
```

## Sources

- `standards/`: canonical, agent-readable principles.
- `blueprints/codex/`: lean `AGENTS.md` and graph entry point.
- `templates/`: compatibility library for existing Cursor and Claude workflows.

## Installation contract

- `init --dry-run` reports every destination without writing.
- `init` writes only missing or identical files.
- A different existing file is a conflict and is preserved.
- `init --force` replaces conflicts only when deliberately requested.
- Installed standards land under `docs/standards/`.

The CLI uses Node.js standard-library modules and has no runtime dependencies.

## Related

- [Template standard](template-standard.md)
- [Contributing](contributing.md)
- [Canonical architecture standard](../standards/architecture.md)
