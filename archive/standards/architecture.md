---
type: standard
title: Architecture
---

# Architecture

Use boundaries that describe ownership:

| Layer | Owns | Avoids |
|---|---|---|
| UI | Screens, visible states, composition, labels, event wiring | Durable business rules and database policy |
| Hooks/controllers | Interaction state and client orchestration | Authorization and persisted invariants |
| Domain modules | Business rules and canonical transformations | UI, transport, and framework concerns |
| Routes/actions | Parse, validate, authorize, call domain logic, map results | Multi-step business workflows |
| Provider adapters | Vendor payloads and capability differences | Leaking vendor quirks to callers |

## Rules

- Ask which domain module owns new behavior before choosing a route or component file.
- Keep route handlers and server actions thin.
- Return canonical backend records rather than client-invented database-shaped objects.
- Put provider-specific behavior behind provider adapters.
- Give each important invariant one home.
- Test behavior through the same stable interface callers use.
- Do not test through an interface merely to reach private helper internals.
- Prefer server components and server-side data access until browser interaction requires client code.
- Fetch independent data in parallel; avoid sequential waterfalls.

## Related

- [Coding practices](coding-practices.md)
- [Security](security.md)
- [Testing](testing.md)
