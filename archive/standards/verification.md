---
type: standard
title: Verification
---

# Verification

Proof must match the risk and surface of the change.

## Required pattern

1. Discover the repository’s authoritative commands from its scripts and guidance.
2. Run the smallest targeted check while implementing.
3. Run authoritative typecheck, lint, and relevant tests before completion.
4. Run a build when compilation, routing, bundling, or production behavior could change.
5. Inspect the final diff for unrelated edits and false documentation claims.

## User-visible changes

- Check the real UI in a browser.
- Verify desktop and mobile when responsive behavior applies.
- Exercise loading, empty, error, success, keyboard, focus, and permission states that changed.
- Confirm layout geometry and overflow when spacing, navigation, overlays, or scrolling changed.
- Add or update deterministic browser coverage for important repeatable behavior.

## Honest reporting

- Distinguish targeted checks from full-repository checks.
- Name pre-existing failures and the exact command that exposed them.
- Do not claim a deployment, push, migration, API mutation, or browser result without verifying it.

## Related

- [Testing](testing.md)
- [Change safety](change-safety.md)
