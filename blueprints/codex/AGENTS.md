# Agent Guide

Start at [docs/index.md](docs/index.md).

## Required reading

- Read the relevant standards linked from the knowledge graph before editing.
- Inspect repository scripts and configuration to discover authoritative commands.

## Critical rules

- Preserve unrelated work and inspect dirty git state before editing.
- Keep business rules out of UI and transport adapters.
- Derive identity and authorization on the server; never trust client authority.
- Verify the changed behavior with the smallest meaningful checks.
- Browser-check every user-visible change.
- Keep this file lean; put project detail in linked concept pages.
