---
type: standard
title: Testing
---

# Testing

Optimize for confidence, not coverage percentage.

## Test layers

- Unit tests: pure rules, transformations, parsing, and edge cases.
- Integration tests: modules working through real public interfaces with boundary dependencies controlled.
- End-to-end tests: critical user journeys, permissions, routing, and browser behavior.

## Rules

- Test behavior users and callers depend on, not implementation details.
- Put most coverage at module and integration boundaries.
- Mock at system boundaries such as network, clock, filesystem, or vendor API.
- Avoid mocking internal functions merely to make the implementation easier to assert.
- Every bug fix should gain a regression test when the failure can be reproduced deterministically.
- Architecture changes to business-rule modules require focused module-level tests.
- Use E2E tests selectively for valuable workflows; do not substitute them for domain tests.
- Keep tests deterministic, isolated, and readable from failure output.
- When manual browser verification proves a repeatable UI flow, preserve it as an E2E test when practical.

## Related

- [Architecture](architecture.md)
- [Verification](verification.md)
