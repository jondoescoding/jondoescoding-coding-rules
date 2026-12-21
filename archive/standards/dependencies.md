---
type: standard
title: Dependencies and Dead Code
---

# Dependencies and Dead Code

## Dependency rules

- Add a package only when the same change imports it from reachable application or test code.
- Prefer existing dependencies, platform APIs, and standard libraries.
- Check current official documentation before relying on a version-sensitive library contract.
- After adding or removing a package, inspect why it is installed and search for reachable imports.
- Document a direct optional-peer dependency only when the runtime genuinely needs it.
- Keep lockfiles synchronized with the selected package manager.

## Dead-code rules

- Verify symbols, routes, exports, dynamic registrations, tests, and framework conventions before deleting code.
- Treat automated “unused file” findings as evidence, not proof.
- When removing a feature, remove its routes, exports, registries, state, schemas, migrations when safe, documentation, and tests.
- Do not keep full prototype implementations for “coming soon” features.
- Store disposable experiments and screenshots outside production source.
- Re-run the relevant diagnostic after cleanup and compare results.

## Related

- [Coding practices](coding-practices.md)
- [Change safety](change-safety.md)
