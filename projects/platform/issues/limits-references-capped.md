---
state: done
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
- 2026-12-14, plat-md: done at githost c2cb405c. Each row:
  - **Closing keywords** (`refs.ts:34`): fixed. No cap per text; a "Fixes #n" past the 20th
    reference closes n. Bounded by the text: a 65,536-character body holds ≤ 9,362, and each
    is local rows with no subrequest.
  - **50 per push** (`store.ts:1951`): fixed for closing keywords, which are no longer counted.
    `referenced` events are kept at 50 per page of commits (MAX_COMMIT_REFS), documented.
  - **100 commits per push** (`pulls/consumer.ts:40`): fixed. Pages of 100 commits and ≤ 256 Ki
    characters, each sending the next as `collab.commit_refs` (5 subrequests, audited).
    Only a push past the engine's log caps (100,000 commits or 10 s) stops, and logs it.
  - **4000 characters per message** (`consumer.ts:169`): raised to 65,536, a body's cap.
  - **Kept, documented in docs/api/pulls.md with why:**
    - 20 cross-references and links per text (`refs.ts:34`, `bodies.ts:31`): each writes a
      timeline event and a notification in its issue, and a text naming more is a list;
    - 3 other repositories (`store.ts:1894`): each costs an access check there in the consumer;
    - 10 teams (`store.ts:415`, `feed.ts:260`): each expands to a page of members in the Tenant.
  - **Tests:** closingReferences past MAX_REFS, commitPage, and an API check in collab.ts where
    one commit fixing 25 issues sits under 101 later commits and every issue closes.
