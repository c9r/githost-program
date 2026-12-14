---
state: todo
assignees: [plat-md]
labels: [limits, issues]
---

# References and mentions past a cap are dropped without a word

- `apps/gateway/src/issues/refs.ts:34`: 20 references per text. Past that, no cross-reference,
  and a closing keyword past the 20th doesn't close its issue on merge.
- `apps/gateway/src/issues/store.ts:1894`: 3 references to other repositories per write.
  `:1951`: 50 commit references per push.
- `apps/gateway/src/pulls/consumer.ts:40`: a push reads only 100 commits for "Fixes #n";
  `:169`: a commit message is read only to 4000 characters.
- Team mentions: only 10 teams per text (`issues/store.ts:415`; `events/feed.ts:260`, used at
  `tenant.ts:2317`).
- `apps/gateway/src/bodies.ts:31`: mentions, SHAs and `#n` past 20 per text (100 per page of
  bodies) render as plain text.

Done when: closing keywords always close (process all of them, or refuse the write with a reason),
and every other cap is either raised to where no real text reaches it or noted where it applies
("references past the 20th aren't linked").

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
