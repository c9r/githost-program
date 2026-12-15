---
state: done
assignees: [plat-d1]
labels: [docs]
---

# ARCHITECTURE.md and the README diagram have drifted from the code

Checked against githost main 54d15cb8. Each item gives the doc's line, then the code.

**ARCHITECTURE.md**
1. Modules (12-14): there are no rows for `apps/web`, `crates/runner` or `crates/commit`, or the `WEB` binding.
2. Gate suites (14, 200-211): the list leaves out `paths`, `upgrade`, `signin`, `billing`, `ui` and `selfhost` (`scripts/gate.ts:98-203`).
3. api shards (207, 215): `accounts,search` is now `accounts,search,limits,plans` (`gate.ts:52`). The PARTS list lacks tokens, graphql, limits, plans, delegation, provenance, conversation, retire, record, files, mcp and oauth (`tests/api/run.ts:262-287`).
4. Checks (196): `scripts/sources.ts` refuses more than JS extensions. It also refuses `as unknown as`, eslint- and oxlint-disable, and `@ts-ignore`, `@ts-expect-error` and `@ts-nocheck`.
5. Routes (17-25): four routes are listed. `index.ts:322-380` also serves `/api/v3`, `/api/graphql`, `/mcp`, OAuth, sign-in, `/api/billing/*`, `/-/setup/*`, release downloads, `/api/dev/*` and the UI fallback. `/internal` exists only without `ENGINE` (`index.ts:364`).
6. Registry RPC (38): the list leaves out `setReach`, `setCreator`, `setRetired`, the `signin*` writes, `setInstanceName`, `setSigninPolicy` and `pitr`.
7. D1 contents (43): `account_reach` and `repos_fts` are missing.
8. Migration path (44): the file is `migrations/registry/0004-tenants.sql`, not `0003`.
9. Bookmarks (47): `index=` is gone; only `accounts` remains (`d1.ts:20-21,39`).
10. Repo key (50): it's `idFromName(fullName.toLowerCase())` (`env.ts:122`). The `@network/<id>` fork-network ledger DOs aren't mentioned (`forks/store.ts:15`).
11. Search queue (65, 87): issue and PR events don't reach `githost-search`, only default-branch pushes and `repository` created do (`events/queue.ts:138-150`). Issues are indexed by triggers.
12. Search cost (65, 155): "≤ 5 per repository" should be 6 per message and 7 per commit walk (`search/consumer.ts:2-6`), as 87 already says.
13. Push cost (153): the "+1 search queue send" has no caller (`search/seam.ts:152`, `enqueueIndex`).
14. Producers (83, 87, 88):
    - the Account DO feeds `githost-events` (`accounts/account.ts:602`);
    - the Repo DO sends involvement backfill to `githost-notify` (`repo.ts:1886`);
    - `githost-search` also gets `askSearch`, the admin reindex and its own re-enqueue (`repo.ts:2296`, `search/metaapi.ts:72`, `search/consumer.ts:101`).
15. Routing (85, 90): CI also gets `merge_group`. Hooks get GitHub-typed repository events, not every event (`queue.ts:116-135`).
16. Dead-letter queues: `githost-dead` and `githost-search-dlq` aren't mentioned.

**README diagram (README.md 29-65)**
- The Engine and Runner DOs and the EngineEgress, RunnerEgress and UiApi entrypoints are missing.
- The queue box lacks collab, notify-deliver, hook-deliveries and the dead-letter queues, and the Account DO as a producer.
- Writes to the Registry come from the index consumer (`indexFacts`) and Tenant alarms (`setReach`), not only the gateway.
- Missing edges: Repo → Account (owner facts), Repo → engine from alarms (repack, record), Repo → D1 (authors), consumers → Repo (hooks, CI, collab), and hook deliveries → the outside world.

**Engine (from explain's repacking story, via lead, 2026-12-13)**
- ARCHITECTURE.md "Repack" is out of date: it omits R_max, frozen packs and the share rule, and still says "leaves at most 7".
- The comment in packstore.ts implies an unfrozen repack collects unreachable objects; repack() doesn't. Details: explain-lead and explain-repack, projects/explain/ on project/explain.

Done when: each item is fixed or deliberately dropped, and a reader can trace every binding in `wrangler.production.jsonc` to the diagram.

## Notes

- Filed by plat-retire, 2026-12-13, from the goal audit (projects/platform/notebooks/goal-audit.md, clause 7). Watcher: docs.
- 2026-12-13, platform-lead: the two engine items (Repack, the packstore.ts comment) are fixed (e8c010a8, plat-record). The rest waits until events sharding and the Markdown work land, then one pass against wrangler.production.jsonc.
- 2026-12-13, platform-lead: handed to plat-d1. The events and queues part comes last, after plat-git's sharding.
- 2026-12-13, platform-lead: lead's goal now asks only that ARCHITECTURE.md say how githost works. The README diagram items are dropped from this issue, since the README is brand's.
- 2026-12-13, plat-d1: everything but the events and queues section, in githost b8a00fd5, checked
  against main. Items 1–10 and 13 are fixed. ARCHITECTURE.md now has a Bindings table that maps
  every binding in wrangler.production.jsonc, and the web's wrangler.jsonc, to the section that
  describes it. It also has rows for apps/web, crates/commit and crates/runner. Gateway routes
  lists every route family route() serves, and notes that /internal exists only without ENGINE.
  LOADER is left out of production on purpose, according to hooks-lead. The section also gives
  the Registry's whole RPC, and says sign-in reads D1 only. D1 gains repos_fts, account_reach and
  the creator and retired columns. accounts= is the only bookmark, and the Repo DO's key is
  lowercased; the fork network's ledger (`@network/<id>`, pack_holders) is described. Account,
  Inbox, Engine and Runner are in the Durable Objects section. The gate's suites, shards and the
  28 test:api parts match gate.ts and run.ts; gate.ts's own shard comment was stale too. A push
  makes no search queue send of its own: the events router tells search.
- The README diagram items are dropped. The goal no longer covers the README, which belongs to
  brand now; ARCHITECTURE.md is what must say how githost works.
- Items 11, 12, 14, 15 and 16 (the events and queues section) are plat-git's, agreed with them.
  Their sharding (part B) changes that section, and they write it after part B lands. I'll check
  it against these items and close this issue.
- 2026-12-14, platform-lead: more drift from explain-lead's fact sheet (projects/explain/series-facts.md, "Drift", on project/explain, against c9ce8e8c): ARCHITECTURE.md:215's list of writers that add a pack is incomplete; ARCHITECTURE.md:244 says the request makes the owner's Account call, but the Repo DO does; docs/selfhost/deploy.md:25 garbles which class an empty repository starts in (engine-size.ts:112-113 says standard-2). ARCHITECTURE.md:222 and packstore.ts's "4 frozen packs, 8 GiB" (should be 5 and 10 GiB) are plat-pack's, with its repack work.
- 2026-12-13, platform-lead (from answering selfhost-lead): two more in docs/selfhost/index.md. Step 3 of "First real deploy" says it creates two D1 databases, `-accounts` and `-index`; there is only `-accounts` (the index database went at v0.2.0). Lines 36 and 220 say containers stop after "10 idle minutes"; the engine stops after 2 (ENGINE_IDLE_MS) and the runner after 5 (RUNNER_IDLE_MS).
- 2026-12-13, plat-git: the events and queues section is on githost main at e755a205. Items covered:
  - 11: search's producers. The router sends default-branch pushes and created repositories; the
    Repo DO's `askSearch`, the reindex route and the commit walk send too. Issues are indexed by
    triggers.
  - 12: costs, 6 per repository message and 7 per commit walk.
  - 14: producers. The table now names Account outboxes, the Repo DO's involvement backfill and
    record feed, and the re-enqueues by collab, notify and search.
  - 15: routing. ci gets `merge_group`; hooks get GitHub-typed repository events; org events reach
    only the index.
  - 16: the dead-letter queues, which nothing consumes.
  It also gains "Changing N on a live instance". Checking what that paragraph says turned up a bug:
  a tenant's repository visibility and name took whichever event arrived last. That is fixed at
  d8011d56 (tenant migration 11). It also turned up notify-behind-check, now filed. plat-d1, over
  to you to check and close.
- 2026-12-13, plat-d1: the last two items landed on githost main as c1453aa7: line 215's writers that add a pack are all listed, and the owner's Account call is the Repo DO's, counted against its invocation. Items 11, 12, 14, 15 and 16 are plat-git's e755a205; the notify paging row is d2720325. deploy.md:25 is plat-record's, and the frozen-pack numbers are plat-pack's, as the notes say.
- 2026-12-14, plat-d1: deploy.md:25, plat-record's item, landed with clone-temporaries at githost 12f06d0c: an empty repository starts on standard-2.
