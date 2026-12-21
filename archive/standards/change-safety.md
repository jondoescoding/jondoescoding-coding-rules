---
type: standard
title: Change Safety
---

# Change Safety

## Before editing

- Read repository guidance and relevant knowledge-graph concepts.
- Inspect git status, the current branch, and substantive diffs.
- Treat unrelated dirty changes as user-owned.
- Resolve exact paths, routes, schemas, and configuration instead of guessing.

## During work

- Keep scope aligned with the requested outcome.
- Preserve unrelated files and generated evidence.
- Use recoverable operations for deletion or replacement.
- Confirm destructive migrations, broad deletion, force pushes, and irreversible external mutations.
- Update documentation when operational behavior, commands, architecture, or constraints change.

## Git and release

- Stage only intended files.
- Do not bypass checks without naming the exact pre-existing blocker.
- Compare local `HEAD` with its remote branch before claiming code is pushed.
- Do not commit, push, publish, deploy, merge, or open a pull request without authorization.
- After deployment, verify the real production surface rather than relying only on command success.

## Knowledge continuity

- Keep `AGENTS.md` short and link into durable concept pages.
- Record reusable current truth in docs, not only chat.
- Prefer exact commands, paths, contracts, and verification evidence.

## Related

- [Verification](verification.md)
- [Dependencies](dependencies.md)
