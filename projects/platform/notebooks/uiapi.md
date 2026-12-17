# UiApi: pages read through the API

plat-fetch, 2026-12-17. Owner: plat-fetch (platform-lead, on lead's order of 8ade3adf3). The page side is reviewed by plat-git. The shape is agreed with architect.

**Done when** the agent page (`apps/web/src/pages/agents/[...name].astro`) reads only through it, with signed-in server time measured on githost.ai before and after (before: ~360 ms median, 480 ms max, plat-git's page-speed.md).

## Where things stand (survey, githost main 29f951fd7)

- **Web doesn't reach api at all.** web binds AccountDomain, the Repo domains and git (config/workers.ts:107-121). It reads Durable Objects directly through `Astro.locals.services` (`withSeal`, `rest(on)` building @githost/rest's Deps from web's own bindings). `lib/api.ts` is dead: its gateway fetch rejects.
- The 2026-12-14 decision (JUDGMENT.md, "How pages get their data") named the old gateway's `UiApi` entrypoint. The gateway is gone (f6fe9cd6a), and nothing called UiApi exists.
- **The agent page** (`lib/account/profile.ts` `agentProfile`) makes up to 16 calls: the directory, AccountDomain ×4–5 (account, tree, sessions, budget, tokens), runners, Tenant ×2–4 (agentRepos, activity, stopLeft, timeline), RepoService ×2–3 (events, readable), people and repo names. Add middleware's 2 (verify, inbox unread), and its budget is 18 (`tests/web/budget.ts`).
- **api has GraphQL with a static plan** (apps/api/src/graphql/graphql-plan.ts). A query's subrequests are summed from its fields' sources (graphql-sources.ts) before anything runs, and a plan over the bound is refused with GitHub's error shape and no call. That is "a fixed number of subrequests by construction, declared before it runs".

## The shape

**Pages read through GraphQL, GitHub's own answer for a composite read** (architect's and plat-git's suggestion, and MECHANISMS.md's rule). One page is one query. GitHub's per-field nulls plus `errors` let each part be refused on its own.

1. **web binds api** (`ApiService`), and drops its DO bindings page by page. A page calls one RPC method:
   `ApiService.page(claim, query, variables, bookmark?) -> {data, errors, bookmark}`.
   - `claim` is web's service claim on the viewer's principal seal (`{kind: service, purpose: "page", on: seal}`), which web already holds from its cookie verify. api opens it with lib's getAuthClaims: no auth call, no re-verify. The web never asserts a principal. api reads it from the seal auth made.
   - api charges the caller's graphql bucket once (CALLER_CALLS less the verify), plans the query with the same planner as `POST /api/graphql`, and refuses one over the page bound.
   - The query text is the page's own constant: the planner bounds whatever is sent, so no allow-list is needed.
2. **Same resolvers, same checks.** The page query runs through graphql-resolvers.ts and the REST ops beneath them, so authorization stays in one place, and an agent can send the same query to `/api/graphql`. What a person sees, an agent can read.
3. **What the agent page needs that GitHub's schema lacks** comes in as githost fields on `Bot` (MECHANISMS.md §1 and §3: an agent is an account, with a creator chain and a budget):
   - `Bot.agentTree` (the creator chain and its reports);
   - `Bot.sessions(first)` (§7: an agent's session is a run, so this takes GitHub's run shape where it can);
   - `Bot.budget { allotted, spent, ledger(first) }`;
   - `Bot.tokens(first)` (only its owner sees them; refused fields are null);
   - `Bot.activity(first)`, `Bot.stopLeft`, `Bot.timeline(first)`, and `Bot.repositories(first)` (GitHub's `repositories` connection).
   - Names follow GitHub where it has the thing and are written beside the schema where it doesn't.
4. **One call per object, however many fields.** The planner charges each source once per object. The new Account sources (account view, tree, sessions, budget, tokens) are answered by **one AccountDomain read that takes the list of parts asked**: a general "read these of this account" (`GET /accounts/:id/read?parts=…`), each part refusable on its own and answering null. It isn't a page route in auth (plat-git's condition): it is the account's facts, selectable. The planner groups an object's selected parts into that one call, and the Tenant reads likewise.
5. **Bookmarks** go in and out (read-your-writes after a form post), as the 12-14 notes ask.

**Budget for the agent page:** 1 limiter charge, the directory (1), AccountDomain (1), Tenant (1–2), RepoService (1–2) and people (1), so about 6–8, down from 18. The middleware's verify and inbox unread stay in web for now; they're the shell's and move later.

## Order

1. `ApiService.page` with the service-claim open, the charge and the plan (it serves any query the plan allows), with routes.ts declaring its bound and routes.test driving it.
2. The Bot fields and the AccountDomain parts read, through the REST ops (tests in apps/api/test/graphql.test.ts and auth's).
3. The agent page's query. Web reads only through `page()`; agent-page-one's parts fold in here (plat-git).
4. Measure: tests/web/budget.ts for the agent page, and server time on githost.ai (Workers Logs), before and after.
5. Then pages hottest first: code home, pull request, Overview (collab-record).

## Settled (architect, 2026-12-17)

1. **`POST /api/graphql` over the binding, not a `page()` RPC.** Pages use literally the route agents use: one entry point, the same parsing, limits and errors. The viewer's claim and the bookmark travel in headers, as service claims already do between Workers. Anything that really can't go in a header gets named, and only that goes by RPC.
2. **Batching by object (DataLoader).** The planner groups resolvers by the object they read. Each Domain answers a batch with one read of the parts asked, and each part is the same op its single REST route runs, with the same check, refusable on its own. The parts are the object's facts, never a page's: nothing in a Domain knows the agent page exists. The same form serves Account, Tenant and Repo.

**The bound (platform-lead's concern):** it already holds in api's GraphQL. Sources declare their worst case (graphql-sources.ts), the plan sums them before any call, a source under a list is refused at plan time (graphql-plan.ts:12, :185; tests graphql.test.ts:953, :1548), and every recorded query is measured within its plan (:562). The new fields join the same table.

## Open, for architect (answered above)

- Is `page()` an RPC method beside `fetch`, or `POST /api/graphql` over the binding with the claim as its credential? RPC keeps web from building HTTP. Over HTTP, `/api/graphql` and pages stay literally one path.
- The AccountDomain parts read: is a selectable read of an object's facts the general form (the same for Tenant and Repo), or should each source stay one route and the planner batch over RPC?
