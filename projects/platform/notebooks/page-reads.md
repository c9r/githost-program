# Page reads: the web reads through typed roll-ups on the gateway

plat-record, from 2026-12-14. Platform owns the mechanism (the gateway's trust boundary); the pages
that use it belong to their owners: collab-record (the Overview), design-head's pr-type (moving the
pages over), plat-record (code home's read).

## Why

architect's judgment ("How pages get their data", projects/architecture/JUDGMENT.md) found the web app
to be an HTTP client of its own JSON API. Each read on a page is its own request through UiApi, and
each one re-verifies the session and re-authorizes on the Repo DO. A repository's code home costs
about 8 session verifies, 8 or more Repo authorizations and 4 engine calls, where 1 of each would do.
That multiplier is most of a popular repository's page-view ceiling on its Repo DO. Lead decided
pages read through typed page reads on UiApi, authenticated once per page, built from the same ops
the REST routes use. The web Worker keeps no DO bindings.

## The shape over HTTP (2026-12-14, after the carrier decision)

platform-lead decided the carrier (carrier.md): HTTP routes and typed clients, not Workers RPC. So no
Page RpcTarget. What the RPC shape below got from a capability, HTTP gets from fewer requests:

- **One request per page.** Each page shape is one typed route on UiApi's `fetch`:
  - `GET /ui/v1/code-home/{owner}/{repo}?ref=`;
  - `GET /ui/v1/overview/{owner}/{repo}?path=`;
  - later the pull request page.

  Each answer includes what the page's header needs: `viewer` and the repository's header facts. The
  page verifies the session once and authorizes once, simply because it makes one request, so no memo
  across calls is needed. Inside the request the handler reads the repository's state once and reuses it.
- **Identity:** the web sends the session as today, as a bearer on the service binding. The gateway
  verifies it at the Account once. On its way to the Repo DO (and other Domains), the verified principal
  travels as the claims credential under INTERNAL_SECRET (carrier.md), checked at the DO's edge. The web
  never asserts a viewer.
- **Page-view charge:** once, by the page's one request, as the PAGE_VIEW header does now.
- **Read-your-writes:** `x-githost-bookmark` in and out, as the web's HTTP calls do today.
- **Answers:** typed JSON with a typed client function in the web (backend-client pattern). Expected
  outcomes are statuses with typed error bodies (404, 403, 410, 301 with `Location`).
- **Budget:** per request, which is per page. tests/api/budget.ts fixes each page route's count, and
  tests/web/budget.ts counts one service-binding subrequest per page (two for pages with live islands,
  if any).
- **Unchanged:** the Overview's single Repo DO read (projectRead), its capped lists, the stored HTML
  with its renderer version, code home's one combined engine action, and "a read exists only because a
  page shape needs it".

The RPC-specific counting questions below (calls on a returned stub) no longer arise. They're kept
for the record.

## The shape (agreed with collab-record and architect, 2026-12-14; superseded by the above)

- `UiApi.page(session, { ip, bookmarks })` verifies the session once and charges the page-view
  limiter once (replacing today's PAGE_VIEW header). It answers either a refusal with its Retry-After
  or a `Page`, an `RpcTarget` holding the verified principal in a `#private` field. RPC doesn't expose
  private fields or instance properties, so the web can neither read nor forge who the viewer is: it
  never passes a viewer.
- **One method on Page per page shape**: `viewer()` (the header), `codeHome(repo, ref?)`,
  `overview(repo, path?)`, later `pull(repo, number)`. There are no per-table getters; a read exists
  because a page shape needs it.
- **Authorization:** each read authorizes its repository with the REST routes' own authorize and
  `access()`, so there is no second permission path. It's memoized per repository inside the Page,
  together with the repository's state read. So the header plus a page on one repository costs one
  `access()` and one state read, and the header's repository facts come from that same read
  (architect's point 5).
- **Answers are typed values**, `{ ok: T }` or `{ status, message, location? }`. Expected outcomes
  (404, 403, 410, 301) never throw, since a throw over RPC loses its shape.
- **Read-your-writes:** the Page takes the request's `x-githost-bookmark` values and returns the
  newest bookmark for the response, as the web's HTTP calls forward it today.
- **Web side:** one Page per request in the middleware (`Astro.locals.page`), calls pipelined
  (`env.API.page(…).viewer()` is one round trip), and the stub disposed in a `finally`, including
  when rendering throws or a stream is cancelled. A held stub keeps the UiApi invocation alive.
- **The Overview** (collab-record): memoized authorize and state, then one Repo DO call,
  `projectRead(viewer, path)`, the same method GET projects/<path> calls. There's no engine call. Every
  list in its answer has a stated cap and a cursor (architect).
- **Code home** (plat-record): memoized authorize and state, then one combined engine action
  answering log, tree, last commit and readme for one commit, planned with the read instead of
  calling four existing ones.

## What a call costs, and how it's counted

What Cloudflare's docs say (read 2026-12-14):
- [RPC](https://developers.cloudflare.com/workers/runtime-apis/rpc/): "Calling any method on the
  stub actually makes an RPC back to the original object, where it was created." Pipelining: "Only
  one round trip!" for a call on a promised stub.
- [RPC lifecycle](https://developers.cloudflare.com/workers/runtime-apis/rpc/lifecycle/): "if any
  stubs are passed, then the execution context is implicitly extended until all such stubs are
  disposed", and "if the client disconnects, the server's execution context is canceled immediately".
- [Limits](https://developers.cloudflare.com/workers/platform/limits/): subrequests are requests
  "using the Fetch API or to Cloudflare services like R2, KV, or D1". "Subrequests to internal
  services" on Paid "matches configured limit".

**The docs don't say how a call on a returned RpcTarget counts as a subrequest, on either side.**
So the audit rests on the conservative reading:
- **Web Worker:** each call on the Page stub (and `page()` itself) counts as one subrequest.
  tests/web/budget.ts fixes the count per page shape.
- **Gateway:** the reads run back inside the invocation that answered `page()`, so a page's DO and
  engine calls share one invocation's budget, and the audit unit is the page, not the read.
  tests/api/budget.ts sums the costliest page shape (header plus code home). A test asserts that the
  gateway's per-invocation counter (budget.ts) accumulates across calls on one Page. It would fail if
  stub calls started invocations of their own.

workerd doesn't enforce or report subrequest limits locally. So that test proves where the calls
run, not how production counts them.

## Status

- 2026-12-14: shape agreed, and sent to platform-lead and collab-lead. The mechanism is built next,
  then code home's read. design-head hears each read's cost before and after.

## The Overview read (2026-12-14, plat-record)

- **Step 1:** `GET /ui/v1/overview/{owner}/{repo}?path=` answers `OverviewPage` with the viewer, the
  repository's header facts and `project: ProjectPage | null`. That's 1 session verify, 1 authorize
  and 1 Repo call (`projectRead`, the op GET …/projects?path= uses).
- **Step 2,** before pr-type switches the page: OverviewPage also carries what the page reads today
  in 11 calls (pr-type's list from index.astro and RepoSide.astro):
  - refs: empty, branch count, and recent updates without the merge queue's refs;
  - log(30);
  - open pulls: the first 5 by update, plus a count;
  - access;
  - readme: name and HTML, or null;
  - description;
  - viewerCan: write and admin.
- **Step 2's calls (platform-lead, with the owner's rule of no new storage or methods on old
  classes):** the gateway calls Repo's existing reads in parallel, a fixed ~5 Repo calls plus one
  engine call for the README, inside the page's budget. A single combined `overviewRead` waits for
  the Repo Domain, where it becomes one route.
