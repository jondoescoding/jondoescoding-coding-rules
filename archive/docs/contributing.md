---
type: workflow
title: Contributing
---

# Contributing

1. Add or edit the narrowest canonical rule under `standards/`.
2. Run `npm test`.
3. Run `node bin/cli.js init --dry-run` in a clean temporary repository.
4. Run the real initialization and inspect every generated path.
5. Update [the knowledge graph](index.md) when architecture or conventions change.

Use `templates/` only for target-specific legacy material that does not belong in the shared Codex initialization bundle.

Do not publish the npm package, push a branch, or open a pull request unless the user explicitly requests it.

## Related

- [Architecture](architecture.md)
- [Template standard](template-standard.md)
