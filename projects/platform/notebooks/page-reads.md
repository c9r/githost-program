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

## The shape (agreed with collab-record and architect, 2026-12-14)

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
