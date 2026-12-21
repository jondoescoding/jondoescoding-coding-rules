---
type: standard
title: Coding Practices
---

# Coding Practices

Complexity is anything that makes the system harder to understand or change. Add only code that serves a current requirement.

## Rules

- Prefer the smallest complete solution.
- Reuse platform features, standard libraries, installed dependencies, and established project patterns.
- Give modules one clear responsibility and interfaces that are hard to misuse.
- Keep related behavior together and expose less internal detail.
- Extract a helper only when deleting it would spread complexity across callers.
- Introduce an abstraction after a real second implementation or variation exists, not in anticipation of one.
- Use precise types. Avoid `any`, unchecked assertions, fake partial records, and casual non-null assumptions.
- Keep files focused. Treat roughly 300 lines as a prompt to review boundaries, not a mechanical target.
- Comments should explain constraints and surprising decisions, not narrate obvious syntax.
- Remove dead code, stale exports, obsolete routes, and unused dependencies when their removal is verified.

## Before adding code

1. What current requirement does this satisfy?
2. Which existing module owns the behavior?
3. Can the change be smaller?
4. What observable behavior proves it works?

## Related

- [Architecture](architecture.md)
- [Dependencies](dependencies.md)
- [Testing](testing.md)
