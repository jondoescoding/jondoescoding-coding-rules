---
okf_version: "0.1"
title: Coding Rules Knowledge Graph
---

# Coding Rules Knowledge Graph

This repository initializes projects with Jonathan's Codex-ready standards and a lean linked knowledge graph. Cursor and Claude templates remain as a compatibility library.

## Start here

- [Architecture](architecture.md): how templates move from this package into a project.
- [Template standard](template-standard.md): how rules should be scoped, written, and maintained.
- [Contributing](contributing.md): the safe edit, validation, and release workflow.
- [Canonical standards](../standards/coding-practices.md): the installable rules derived from Prompt Bank.

## Product boundary

`standards/` is the canonical rule source. `blueprints/codex/` contains the lean router and graph index installed around those rules. `templates/` holds legacy target-specific material.
