---
state: done
assignees: [plat-md]
labels: [limits, events]
---

# Who is told, or acted on, stops at a fixed number

These caps decide which people, pulls or issues an event reaches, and drop the rest silently.
Most were set to keep a turn's subrequests fixed. Paging across turns, as notify does now (PER_EVENT
50 and `resume_after`), keeps that bound and reaches everyone.
- `apps/gateway/src/events/notify.ts:528`: account notices go to the first 100 owners.
- `apps/gateway/src/repo/record-notify.ts:33,34`: a push notifies about 50 changed issues and
  compares 20 columns' top cards.
- `apps/gateway/src/repo/record-feed.ts:29`: a decision's `for:` feeds 20 logins.
- `apps/gateway/src/overlap/store.ts:34,805`: overlap announces 5 other branches and notifies 10
  agents.
- `apps/gateway/src/provenance/store.ts:41,297`: a pull's agents are 20 drawn from 200 log rows
  (its `truncated` covers sessions only), and 100 pulls per head get pushed sessions.
- `apps/gateway/src/search/involve.ts:15`: the involvement snapshot keeps 50 reviewers,
  commenters and mentions each.
- `apps/gateway/src/runners/wake-consumer.ts:52`: a wake judges the first 4 authors (likely).
- `apps/gateway/src/tenant.ts:2554`: `roles()` resolves the first 64 logins, so agents' ancestor
  limits on a large collaborators page go unresolved (checked).
- `apps/gateway/src/repo.ts:4509`: session attach updates 100 open pulls (likely).
- `apps/gateway/src/pulls/forks.ts:41`: 3 pulls per fork branch are re-synced on push (likely).
- `apps/gateway/src/pulls/queue.ts:804,679`: the alarm visits 20 queued bases, so check timeouts
  on the 21st never fire; a CI change settles 5 entries per group head (likely).
- `apps/gateway/src/pulls/store.ts:1835`: a reviewer hand-off doesn't assign when the assignee list
  is full.

Done when: each reaches everyone it should across turns (with a cursor, as notify does), or the
write that would name too many refuses with a reason. A test past each cap.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
- 2026-12-14, plat-md: done, landed on githost main as 669721c8. Each row:
  - Account notices (notify.ts, 100 owners): **pages.** `accountNotice` sends NOTICE_RECIPIENTS now
    and keeps the rest in `notice_pages` (event, title, url, `after`), a paged Account alarm work,
    one sendBatch a turn. Test: test/fanout-caps.test.ts, an org notice to 250 owners reaches all.
  - record-notify (50 issues, 20 columns): **raised past reach.** NOTIFY_ISSUES = DIFF_FILES = 500
    (the engine's diff never names more files than that; record/issues.rs MAX_FILES says so), and
    NOTIFY_COLUMNS = 2 × that. All local SQL. A rebuild past 500 files tells no one: that belongs to
    record-caps. Test: record-notify.test.ts, 120 new issues all told.
  - record-feed `for:` (20): **raised and kept with why.** FOR_LOGINS 100 (≤ 50,000 local rows a
    pass); past 100 a decision is for a crowd, and the card shows CARD_FOR 20 names (100 would pass
    the 128 KB message limit). Documented in docs/api/record.md.
  - Overlap (5 branches, 10 agents): **raised and says.** EVENT_REFS 50 branches an event names; the
    rest are on `remote:` and GET …/overlaps (which says `x-githost-truncated`). Agents told: no
    longer sliced. Test: 12 branches and 16 agents in fanout-caps.
  - Provenance (20 agents of 200 rows; 100 head pulls): **says, and uncapped.** `agents_truncated`
    when there are more (a scan past PULL_AGENTS_SCAN says so too); head pulls' LIMIT 100 removed
    (local SQL, bounded by open pulls).
  - Involvement (50 each): **raised and trimmed per recipient.** PEOPLE_MAX 200 a list (≈ 25 KB of
    envelope); `involvedFor` gives each recipient their own facts, so everyone involved is told.
    docs/api/code.md says the rest.
  - Wake authors (4): **raised, kept past that with why.** WAKE_AUTHORS 100 (≤ 4 KB of logins,
    judged in local SQL with at most one profile read); a hundred different people at once waiting
    on one agent is past any tree's. Test: wake.test.ts keeps 5.
  - `roles()` (64 logins): **raised past reach.** ROLES_MAX 800 = a collaborators page of 100 ×
    MAX_CHAIN 8. Test: roles of 100 logins.
  - Session attach (100 open pulls): **uncapped** (local SQL).
  - Fork pulls (3): **pages.** The push event lists up to FORK_PULLS_LISTED 100 (8 KB); each
    invocation syncs FORK_PULLS_FOLLOWED 3 and sends the rest on as one `collab.fork_sync` (+1:
    push and collab.fork_sync ceilings 12 → 13, ARCHITECTURE.md and tests/api/audit.ts). Past 100,
    the next push names them. Test: queue-caps.test.ts, 8 pulls synced over 3 invocations.
  - Merge queue (20 bases, 5 entries): **uncapped** (local SQL): every queue's timeouts fire. Test:
    25 queued bases in fanout-caps.
  - Hand-off with 10 assignees: **says.** handBack reports `full`, and the retirement notice says
    "N items already had 10 assignees, so you weren't added". Test: retire.test.ts.
