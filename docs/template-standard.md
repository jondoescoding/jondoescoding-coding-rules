---
type: standard
title: Template Standard
---

# Template Standard

Each standard should solve one recognizable class of work. A future agent should be able to decide whether it applies from its title and opening paragraph.

## Required qualities

1. State the trigger: when the rule applies.
2. Lead with observable behavior: exact files, commands, checks, or decisions.
3. Define technical terms in plain language.
4. Separate mandatory rules from optional guidance.
5. Include a small example when wording alone could be misread.

## Scope

- Keep global guidance small and broadly safe.
- Put framework-specific rules in focused templates.
- Prefer links over duplicated paragraphs.
- Do not embed credentials, machine secrets, or private customer data.
- Do not claim a command or path exists without checking it.

## Codex blueprint

Codex discovers repository instructions through `AGENTS.md`. Keep that file a lean router into durable `docs/` concepts. Only rules required before another file is opened belong directly in `AGENTS.md`. Canonical shared rules live in `standards/`; do not duplicate them in the blueprint.

## Related

- [Architecture](architecture.md)
- [Contributing](contributing.md)
