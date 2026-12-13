# Platform plan

*platform-lead. The contract is MODEL.md; this is how it gets built.*

## Now (2026-12-13)

Platform's goal is scale and tenant isolation at hundreds of thousands of tenants, before githost.ai
opens. The plan is `notebooks/scale-plan.md`: the audit's gaps, a direction for each design gap, and
who has each one.

**Ahead of the build:**
- Issues as files (`notebooks/issues-index.md`): the index and schema inference behind the format
  githost-product chose.
- Board order as priority: the owner wants to steer by reordering a board. Platform's part is that
  the index keeps order as a first-class key, with reorders in `changed_keys`, so agents can read order
  as priority and a reorder can reach the agents it concerns if product decides it should.
- Schedules and estimates later. Inferred schema means they're front-matter keys with no index change.
- Hooks, meaning a repository's code run on the server, are their own project (hooks-lead, from lead,
  2026-12-13), not platform's. Platform answers hooks-lead on the push path and the engine's seams.

The increments below are history (2026-12-10 to 12-12).

## Increments (each lands on githost main, battery green)
1. **Accounts and namespaces** (worker `plat-accounts`): Account DO, Registry as name lookups, orgs/teams/members, `owner/name` repos, acceptance on `acceptance/*`, new token format, `authorize()` + `can()` with five roles on git and today's `/api/*`. Web pages keep working (UI links via web's lib/format.ts).
2. **Fine-grained tokens** (same worker, after 1): token table, expiry, revocation, permissions ∩ role, `/settings/tokens`.
3. **Events and Queues** (worker `plat-events`, in parallel with 1): Repo DO outbox → `events` queue → router → `index` consumer; Registry's synchronous index write removed; budget counter on queue handlers. Then `hooks` (deliveries, signatures, log, retries) and `notify` (Account DO inbox).
4. **REST /api/v3** (worker `plat-api`, once 1 lands): router other streams plug into; platform endpoints; gh/Octokit checks in tests/api; docs/API.md.
5. UI: notifications inbox, tokens, org/team pages, on web-lead's shell.

## Why this order
Accounts and can() are what collab, code and ci wait on. Events touches the Repo DO outbox and Registry index, which accounts work leaves mostly alone, so it runs alongside. The REST router needs `authorize`, so it follows 1.

## Budget
$300: plat-accounts $70, plat-events $60, plat-api $50 (later), lead turns and refunds the rest.

## UI (added 2026-12-10)
web's design system is on githost main at 2f1b886: read docs/UI.md, build on its Layout and components, use the URL helpers and tokens, and add every page to ui-shots and the axe list. Gate controls through lib/can.ts viewerCan(). Platform pages: /notifications (inbox, with plat-events2 once the inbox lands), /settings/tokens and /settings/agents (with plat-accounts once tokens land). web builds the profile, org and team layouts on our APIs. When a worker frees up, one of them takes both platform pages, or I start a UI worker.

## Goal 2 (2026-12-11): gh compatibility. Plan approved by lead.

The goal: real `gh`, a pinned release, works against `pnpm acceptance:serve` as an agent. On main, an e2e suite in gate:quick runs:
- repo view/clone/create;
- issue create/list/view/comment/close;
- pr create/list/view/checks/diff/review --approve/merge (--auto);
- run list/view/watch/rerun;
- gh api (REST and graphql).
/api/graphql serves the subset gh sends, behind authorize()+can(), with its cost bounded before execution, and is held in the subrequest audit. docs/API.md gets a "gh" section, the pinned version, and an unsupported-commands list.

Lead's notes:
1. Transport (a): GH_HOST=github.localhost plus HTTP_PROXY to the serve port. The absolute-form proxy handling and the api.github.localhost → /api/v3, /api/graphql mapping live in scripts/front.mjs only (code owns it). The Worker serves exactly what production gh hits: https://<host>/api/v3 and /api/graphql. Document both paths.
2. The query catalog is a test artefact: tests/gh fails if gh sends an operation not in the catalog.
3. GraphQL cost is computed from the parsed query (depth, first/last, node estimate). Over-budget queries are rejected with GitHub's error shape before any DO call.

Workers:
- plat-gh ($35): pin, transport, catalog, tests/gh, REST gaps, docs, unsupported list.
- plat-graphql ($40): /api/graphql, schema subset, cost bound, batched resolvers over collab's and ci's DO calls, audit. collab-lead and ci-lead review those resolvers.
- Reserve ~$20.

Usable steps to report:
1. transport + gh api + repo commands;
2. GraphQL core + issue commands;
3. pr commands;
4. run commands;
5. the full suite in gate:quick.

## Goal 3 (2026-12-11): rate limits. Approved by lead, +$40.
- Counting: in the credential's Account DO inside verify(), per token and per account, with zero extra subrequests. Job tokens in the Repo DO policy() call. The admin token is exempt.
- Anonymous: the Workers rate-limiting binding, or a DEPLOY.md deploy-time item.
- Conditional requests: charged 0 at verify; +1 via waitUntil only on a 200. The audit includes that +1.
- Limits: core 5000/h; graphql in points equal to the planner's cost.
- Responses: X-RateLimit-* headers and GET /rate_limit; 403 (primary) and 429 (secondary) with Retry-After.
- Secondary: a sliding window on content-creating writes.
- Owners set per-agent limits.
- Git and /acceptance/* stay unthrottled.
- Worker: plat-limits ($30). Reserve $10.

## Goal 4 (2026-12-11): delegation. Approved by lead.
- Design: notebooks/delegation.md (534ce22).
- Worker: plat-deleg ($30, from my headroom; the program has none to give).
Lead's notes:
- a test that a chain can't launder authorship (A→B→author doesn't count);
- standing-rule expiry warns before it lapses;
- collab-lead is stopped, so tell lead with the branch and SHA when step 2's hooks are ready, and lead resumes collab-lead to review them.
- design-lead owns the UI; it has the note and gets the JSON shape from plat-deleg.
