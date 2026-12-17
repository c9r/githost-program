# Repository webhooks on the system (plat-webhooks)

Started 2026-12-15 by plat-webhooks. Brief: GitHub's repository webhooks on the system, with main's checks or stronger (parity rows G-497..G-515 in tests/parity/git.ts). Main's implementation is in apps/gateway/src/hooks/ (api.ts, store.ts, deliver.ts, target.ts) and in prepareDelivery in apps/gateway/src/repo.ts.

## Handoff (plat-webhooks, 2026-12-16, moving to githost.ai's containers)

Read this first. Everything below it is older history.

**Landed on githost main today:**
- `release` trigger d468eacd4.
- `pull_request_target` 2400826d9.
- Overlap credit and open work 9292daf29. It also fixed main's red repo suites: the mirror migrations in the fixtures, and `mirror` left out of exports.
- `ended/` is never open work 6836dc276.
- #10's job `key`/`needs` and `?actor=` for an agent login 34d225270.

The repository webhooks themselves (this goal) are on main from earlier rounds: CRUD, signed delivery through a queue, the SSRF guard at create and delivery, redelivery with caps, and counted subrequests. Rows G-497..G-515 read same or different, none declined.

**Nothing in flight.** Main is held by the lead (history change): land nothing until the lead says it's open.

**Next:**
- The hook-limits (#168) write-up, once hook-limits is live on githost.ai. Not before: it describes a hole.
- When plat-pack's 152 lands, check that `ci-dispatch.test.ts` "fork's packs borrowed" passes. 152 changes that test's expectation for f959f60ce. Nobody else should touch it.
- hooks-work's `workOn` should use `OverlapOps.openWork`, as agreed. Check after their landing.
- STATUS still lists "Changing an issue kept as a file starts no `issues` workflow or webhook (plat-webhooks)". Check whether hooks-build's record-events closed it, and fix the line or the gap.
- Possible: `workflow_run` as a trigger; a REST twin for Settings › Actions' pull_request_target switch.

**Left local, not pushed, all superseded by what landed:** never-fires-1 (old drafts of ci-asks), main-red-1, prebuilt-1 (serve:system suites, landed as sys-battery's /26), and public-fetch-1's local tip. Each conflicts with main now. Their remote proposals, where they exist, are the useful copies.

**Working notes:**
- land.ts is project/platform's `projects/platform/tools/land.ts`, run from the githost clone. Before it: merge main, run `node scripts/parity-repoint.ts` and commit.
- Run the suites on GitHub with away.ts `--all`. Main's own failures at the time: test:web merge queue/retire/watching, auth's agents-making-agents, ci-dispatch fork borrowed.

## Where it stands

The proposal is githost branch `proposal/plat-webhooks/1`, off project/platform. It has two increments and a merge of project/platform:
- Repo: the webhooks aspect, the delivery consumer and fan-out.
- api: the REST routes and the parity rows.

- Rows: G-497..G-515 are 12 same and 7 different. Each different row is stronger than main or states its reason. None is declined. The gate (apps/web/test/gaps.test.ts) passes.
- Tests:
  - apps/repo/test/webhooks.test.ts: 19 tests, against the real Repo DO with counted fake ports, and the consumer with a fake send.
  - apps/api/test/webhooks.test.ts: 4 tests.
  - apps/api/test/routes.test.ts: one case per new route, against its bound.
  - The whole repo suite passed before the merge: 1334 tests.

## Design, and why

**Who decides.** The Repo object decides who may, through `hooks:admin` in webhooks-http.ts `admin()`. It answers Not Found to anyone it refuses, as main and GitHub do:
- a writer;
- a stranger;
- a signed-out caller, through api's anonymous `collab` claim.

An agent's stale or expired grant keeps its 401. api passes every caller through and never answers 401 on these routes.

**What's checked where.**
- rest (packages/rest/src/webhooks.ts) reads GitHub's body:
  - `name` must be "web";
  - `config` and `config.url` are required on create;
  - `content_type` must be json or form;
  - a secret may be a string, number or boolean.
- The Repo checks everything it stores (webhooks-ops.ts `resolve`), so mcp and web get the same checks when they call it:
  - the URL is at most 2,048 characters, against webhooks-target.ts (main's target.ts without its allowPrivate switch);
  - events are at most 100, each `^[a-z_*]{1,64}$`;
  - the secret is at most 1,000 characters;
  - at most 20 hooks, counted in the create's transaction.

**The secret is sealed, and never leaves the Domain** (webhooks-seal.ts):
- It is AES-GCM under an HKDF key from DATA_KEYS (info `githost webhook secret v1`), bound to the repository's id, stored as `s1.<kid>.<…>`.
- It is opened only in `prepare`, which builds and signs the request inside the Repo. The consumer gets headers that are already signed.
- If no key opens it, the delivery is recorded as "refused: the hook's secret can't be read" and never sent unsigned.

Main stored the secret in clear and handed it to its consumer. That is why G-506 reads "different (stronger)".

**Fan-out uses the Repo's actor queue, not githost-hooks.**
- `RecordEvent.event` calls `WebhooksOps.recorded` in the event's own transaction. That reads at most 20 hook rows locally, and queues `webhooks/fanout {seq}` only when an active hook subscribes to one of the event's GitHub events.
- The alarm runs the fanout. It makes one sendBatch to githost-hook-deliveries, at most 20 hooks × 3 events (push + create/delete). Its cost is 1 against the RepoDomain alarm budget of 12.
- Main used a second Workers Queue (githost-hooks, batch 5) with one Repo DO call per repository. Here the event is already in the Domain that knows the hooks, so the extra queue hop and DO call buy nothing.
- githost-hooks is still declared in config/workers.ts and resources.ts with `unconsumed` (main's selfhost lists it). Nothing produces to it. Remove it once main is retired.

**Delivery** (webhooks-queue.ts, consumed by RepoService.queue). Each message costs 3 subrequests, and a batch is at most 4, so at most 12:
1. RepoDomain `POST /webhooks/:id/prepare`, under repo's own `hook-deliveries` service claim. It builds the body with github-shapes, makes 1 directory read for the owner's and sender's names (the webhooks port's `people`), and signs.
2. The URL is checked again (G-512), then the POST is sent with `redirect: "manual"` and a 10 s timeout. A failure's detail is withheld. At most 4,096 characters of the response are kept, read as at most 16 KiB.
3. RepoDomain `POST /webhooks/:id/deliveries` records the result.

Retries happen on no response or a 5xx, at 1 m, 5 m, 30 m, 2 h and 6 h, then the delivery is acked. A refused URL and a 4xx are acked at once. The queue's max_retries is 6.

**The log** (webhooks-sql.ts `insertDelivery`):
- Each hook keeps its own newest 500.
- Nothing older than 30 days is kept or shown.
- Bodies past 64 KiB are cut, and their length is kept.

Main pruned with `delivery_id <= id - 500` on a repository-wide id, so a busy hook could empty a quiet hook's log. The fix is tested. That is why G-514 reads "different (stronger)".

**Redelivery** sends the logged body again under the same guid. When the body was cut, it is rebuilt from the event. repo_events is never pruned on the system (main's outbox expired after 7 days), so 422 comes only when the body was cut and its event row is gone.

**Ports.** Repo.Ports has a new `webhooks` port: `send(messages)` and `people(ids)`, one subrequest each. Every test's ports got `NO_WEBHOOKS` (apps/repo/test/fixtures/webhooks-fake.ts). The webhooks test gives a fake that records each call, and asserts each route stays within its bound.

**Export.** Neither table is exported (export-tables.ts NOT_EXPORTED):
- A restore must not start sending events to outside URLs on its own.
- A sealed secret is bound to this instance and repository.

**github-shapes fix.** Repo's comment and review actions carry their noun (`issues.comment_created`), and the mapping passed `comment_created` through as GitHub's action. It now strips `comment_` / `review_` / `review_comment_`, and maps `synchronized` to `synchronize`.

## Not done yet, for whoever comes next
- **Payload fidelity.**
  - The delivery body is the event's own payload plus `repository` and `sender` (github-shapes deliveryBody without `shaped`).
  - Main built GitHub's full `issue` / `comment` / `pull_request` objects for conversation events (hooks/conversation.ts).
  - github-shapes has the builders: issueCommentPayload, issuesPayload, pullRequestPayload. They need the REST shapes of the issue or pull, read in `prepare` from the Repo's own SQL.
  - Integrations read those objects, so this is a gap. plat-record has it (2026-12-15).
- **The system test through a real receiver.**
  - tests/api/run.ts has main's webhooks part (ping, signed push, 5xx retry, redeliver).
  - It reaches a loopback receiver through serve's routing of a public-looking name. Whether `pnpm serve:system` can do the same for the repo Worker's outbound fetch is unchecked.
- **mcp and web** have no hook routes yet. They would call the same webhooks-client.
- **The `webhooks.*` events** are recorded, with subject kind `webhook`, but are never delivered, as main didn't deliver them.

## Bodies: GitHub's payload for every event (plat-record, 2026-12-15)

Proposal `proposal/plat-record/hook-bodies-1`, with the lead for review. Before it, most events carried our own event's payload beside `repository` and `sender`.

**How a body is made** (apps/repo/src/webhooks/webhooks-body.ts): `prepare` reads the event's subject from the Repo's own rows when the delivery is sent, and shapes it with the same github-shapes functions REST uses. Two things follow.
- The rows can be newer than the event, so what the event itself decides is put back over them (`asOf`): `opened` is open, `in_progress` hasn't finished, `synchronize` is at the head it pushed. A release can be gone by then, so its events keep a few of its facts (`was`), never its notes.
- Who a body names is only known once it's shaped. So it's shaped twice: the first pass records every id asked for, one directory batch names them, and the second pass uses the names. No list of "the ids this event needs" has to be kept in step with the shapes.

**Cost.** `prepare` is bound to 3 subrequests: 1 directory batch for every event, plus engine reads for the commits (a push 1 or 2; workflow_run, check_suite and status 1). The consumer still makes 3 a message.

**Compared with GitHub** by capturing real deliveries on serve:system and walking their fields against the examples in octokit's webhooks package. What differs is listed in docs/api/v3.md, "What differs from GitHub". pull_request_review_thread and fork weren't captured live.

**Open:**
- `workflow_run` `requested`, and each job's `workflow_job` `queued` and `check_run` `created`, are recorded when a runner registers the run, when a fork's run is held, or when the run fails before a runner takes it (ci-jobs-ops.ts recordRequested, recordQueued; on githost main since e07d8be0c). Not when its placeholder is made: one the runner doesn't start would have been announced and never finished. A job that `needs` another is announced with the rest, as main did; GitHub's docs don't say when it sends that one, so that's an assumption. `check_suite` `requested` is never sent: GitHub's docs give repository webhooks a suite's `completed` only.
- A push's paths are all on its head commit. Each commit's own need an engine read that lists files per commit.
- `requested_team` is an id alone: the Repo keeps no team names.

## A merge is a push (plat-record, 2026-12-15)

On main since 52994f1e6. A pull's merge, a queue's landing, a fork's sync and the deletion of a merged head moved their branch without recording `refs.pushed`, so no `on: push` workflow ran and no push webhook was sent. They now go through `recordPushed` (apps/repo/src/refs/refs-ops.ts). Anything new that moves a branch should too. tests/system/merge.test.ts merges a pull request and waits for both.
