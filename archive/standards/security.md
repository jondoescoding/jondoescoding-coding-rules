---
type: standard
title: Security
---

# Security

Every mutation must answer five questions:

1. Who is the caller?
2. May this caller access or change this record?
3. Which exact fields may be read or written?
4. Is this state transition valid?
5. For internal or webhook work, how is the caller verified?

## Rules

- Derive identity from the authenticated server session. Never trust client-supplied user IDs, roles, owners, prices, or permissions.
- Load the existing record and verify ownership or authorization before mutation.
- Validate untrusted input at the boundary with explicit schemas, limits, and allowlists.
- Use explicit writable-field allowlists; never pass arbitrary client objects to storage.
- Rate-limit authentication, mutation, upload, external API, and cost-bearing operations.
- Verify webhook signatures before changing state.
- Keep service credentials in server-only modules and secret stores.
- Never log secrets or return raw database, provider, stack, or filesystem errors to users.
- Make user-facing errors actionable without exposing internals.
- Public operations must document why they are public and enforce public-safe filters, rate limits, and input limits.
- Database functions with elevated privileges require a fixed search path and explicit execution grants.

## Review changed code

Rank security findings by real impact: data exposure, unauthorized mutation, financial loss, denial of service, then maintainability risk.

## Related

- [Architecture](architecture.md)
- [Verification](verification.md)
