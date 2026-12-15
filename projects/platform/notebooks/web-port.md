# web's port to the target system

plat-web, from 2026-12-14. The target is system-design.md (it wins). Goal: apps/web reads and writes
only through repo's and auth's typed HTTP clients carrying the caller's seal; sign-in and OAuth URLs
forwarded to auth through a checked route table; the session cookie opaque to web; the image proxy and
KV assets in web; no page looks or behaves differently (design-head reviews, both engines).

## Where web stands today (inventory, 2026-12-14)

- **Transport:** every server-side read and write goes through `src/lib/api.ts` (`call`/`send`/`list`/
  `text`/`raw`) to the gateway's `UiApi` entrypoint as `http://gateway/api<path>`, with the raw session
  as a bearer. About 200 endpoints: legacy `/api/repos/:repo/...`, GitHub-shaped `/api/v3/...`, and
  `/api/*` (me, session, signin, oauth, billing, events, pulls, agents). Nothing in web bypasses api.ts.
  Most of web's lib types are GitHub v3 shapes the gateway's route handlers produce.
- **Browser calls, same origin, through the gateway's public route with the cookie:** ActivityFeed
  (`/api/events`, `/api/agents/:n/activity`), JobLog (`…/actions/jobs/:id`, `…/logs/live`), Transcript
  (sessions poll, transcript), SimilarIssues (`…/conversations?similar=`). Links: raw files, archives,
  tree JSON, job logs, run log zips, all under `/api/...`.
- **Identity:** the middleware reads `__Host-githost_session` / `githost_session`, then `GET /api/me`
  (charged as the page view) and the unread count in parallel. Sign-in by token sets the cookie in
  `pages/signin.astro`; provider sign-in and OAuth are the gateway's (`/signin/:p[/callback]`,
  `/signin/join`, `/signin/claim`, `/oauth/*`, `/.well-known/oauth-*`), which redirect back to web pages.
- **Not web's yet:** `/-/img/` (gateway imageproxy.ts, MAC'd by the engine renderer under
  INTERNAL_SECRET). No KV binding anywhere. `/avatars/<login>` is named in JSON but served by nobody.
- **Reaches into the gateway:** middleware imports `BUDGET`/`Budget` (budget-count), signin.ts re-exports
  `safeNext` (signin/next), two pages import `repo/front-matter` and `repo/decision-text`, api.ts imports
  types from budget-count and conversations/model, test/routes.test.ts reads accounts/names.ts.
- **Middleware:** a per-request subrequest Budget of 16; bookmarks (`githost_bookmark` ↔
  `x-githost-bookmark`); the strangers' page cache (Cache API, `s-maxage=5`); anonymous page-view
  charge by `POST /api/page-view`.

## The plan

Pages and components don't change: `lib/api.ts` keeps its function names and return types, and only
its implementation moves from the gateway's paths to repo's and auth's clients. That keeps the diff out
of what design-head reviews, except where a URL a browser follows has to move (below).

1. **Off the gateway's source.** Copy what web imports from apps/gateway/src into web (or take it from
   `@githost/lib` where plat-record puts it). Independent of every contract.
2. **Image proxy and KV assets.** Port imageproxy.ts into web's `/-/img/`, under web's own
   `IMAGE_PROXY_KEYS` ring, with a 7-day expiry inside the MAC (secrets.md). The engine renderer emits
   upstream URLs; web rewrites rendered HTML's image URLs to MAC'd proxy URLs as it serves. KV `assets`
   for the proxy's cache and avatars. Marker format to agree with plat-pack.
3. **Identity through auth.** The middleware sends the cookie's value to auth's session exchange, which
   answers a seal (and the viewer); web forwards the seal on every repo call and never reads it.
   Sign-in and OAuth URLs forwarded to auth through one route table, with a test that checks every
   entry against auth's published routes.
4. **The clients.** api.ts's functions reimplemented over repo's and auth's clients, area by area
   (repo reads, collab, record, CI, accounts, notifications, billing, search), each with its contract
   fixtures. Page reads (Overview, code home) as one typed repo read each (plat-record's shape).
5. **Browser endpoints.** The router binds only web and git, so `/api/*` on the page host no longer
   reaches the API. Islands and download links move to web's own routes, served through the clients.
6. **Edge cache.** The strangers' cache stays in web, tagged per repository, with web's purge route
   (plat-git's edge-cache plan).
7. **Assembly** on the one-Miniflare serve with repo and auth, then design-head's review page by page.

## Decisions so far

- **Shapes:** one shared package of pure shapers, `@githost/github-shapes` (plat-fetch), imported by api,
  web and repo's webhook consumer. Web keeps its page types; where v3 has no shape (record, decisions,
  conversations, CI internals) web renders the Domain's own types (platform-lead).
- **Browser endpoints:** islands read under `/-/read/…`; downloads at GitHub's page paths, next to the
  page they come from (`/<o>/<r>/raw/…`, `/<o>/<r>/archive/<ref>.zip`, `/<o>/<r>/actions/jobs/<id>/logs`,
  `/<o>/<r>/actions/runs/<id>/logs.zip`), plain links that work without JS (design-head). Nothing on
  the page host reaches api, locally or deployed (plat-md).
- **Image proxy:** web serves `/-/img/<kid>.<exp>.<mac>/<url>`; markers `/-/img/-/<b64url>` are signed
  at serve time by whoever serves HTML (web, api, mcp hold IMAGE_PROXY_KEYS; only web verifies).
  sign.ts moves to `@githost/lib/image-proxy`, target.ts to `@githost/lib/public-address` (plat-record,
  with its four review points: CryptoKey from workers-types, no `as` on parsed JSON, console.error once
  for a malformed ring; extensions stay `.ts`).
- **Identity:** verify at the cookie's Account (`verifiable()` picks it), aud `["repo","auth"]`, page
  view charged on the `web` bucket; verify's `viewer.siteAdmin` is display-only (platform-lead).
  Cookies that don't verify are charged to the address (AnonLimiter); an address over its limit is
  refused without asking auth for the period (isolate memory).
- **Sign-in routing:** auth takes its own sign-in and OAuth paths by route; web's forward table is gone
  (platform-lead, after VizMode). Recommended to plat-retire: auth's routes stay credential endpoints
  that redirect to web's pages.
- **Config:** web moves onto `workerConfig("web", …)` in the commit that switches its transport, not
  before (platform-lead, selfhost-lead).

## Landed

- plat-web/1 (6e0a52b6 merge): web imports nothing from the gateway's source.
- plat-web/2 (1c8c06d4 merge): image proxy and marker signing in web; web's UI tests on one Miniflare.
- plat-web/3 (2bedcc7c merge): auth client, identity and the cookie shed, not yet wired.
- plat-web/4 (50dde9afc, proposed): routes test takes RESERVED from @githost/auth/names (join,
  connect checked); every code in auth's SIGNIN/JOIN/CLAIM_ERRORS has a sentence in lib/signin.ts,
  held by test/signin.test.ts. Two new sentences (join `state`, claim `session`) sent to design-head.

- plat-web/5 (merged): oxfmt on api.ts and signin.test.ts.
- plat-web/9 (37d53c509, proposed, on plat-git's repo-exports-1): repo's clients see a structural
  DomainResponse (platform-lead's ruling, lib-2 takes the same shape), and web's push devices and read
  marks over InboxClient (src/lib/inbox/push.ts).
- plat-web/10 (3c05ac268, proposed): CodeFailed.value typed; /code's cost per action.
- plat-web/8 (merged): signed-out raw answers send `Cache-Control: no-cache` (plat-d1).
- plat-web/7 (14a4b2e9 merge): raw's isolation headers (below) and CodeClient generic per action.
- plat-web/11 (0e78dc0a merge): structural DomainResponse in repo's interim lib; push devices and
  marks over InboxClient (src/lib/inbox/push.ts).
- plat-web/12 (bfab6ff4 merge): web uses @githost/lib/bytes; its own copy deleted.
- plat-web/13 (6d103a13d, merged in eb6a81b3): commit authors resolved through @githost/directory/read
  (src/lib/directory/people.ts); repo's CodeStreamed body is a structural CodeBytes, so the two
  double casts are gone.
- plat-web/14 (2777996f6, proposed): repo's own stream passes to raw and archive responses
  untouched (plat-pack), so workerd pipes it; streamFrom only for peeked text and stand-ins.
- plat-web/15 (22f089dfe, proposed, on 14): identify() over @githost/auth/credential-client; web's
  auth-client, auth-contract and domain modules gone; cloudflare:workers from lib's runtime-modules.
- plat-web/17 (fd4f01473, merged in 7b24bdb46): withGrant
  (src/lib/grant.ts): grant-pending, lib's 503 or a code read's Refused, waits Retry-After (max 5 s)
  and retries with the same seal, at most twice; grant-stale re-verifies once. At most 4 calls and 1
  verify.
- plat-web/18 (c3e6f8ec1, proposed): @githost/rest/bodies, Markdown bodies to HTML for every
  front in at most 3 calls (link facts, the directory batch, one /code markdown render).
- plat-web/19 (582e438ca, proposed, on 18 plus plat-fetch's agent-names): bodies link owned agents'
  `@owner/name` (and the owner's bare `@name`) through the directory's agents index, in the same batch.
- plat-web/20 (cdc59f36b, proposed): the switch's first commit. web is workerConfig("web"), binding auth
  and repo only (no gateway); identify() wired, seal on locals.services, unread from the inbox,
  strangers' repo reads charged on AnonLimiter. A page that still reaches locals.api is pending: it
  renders /404 with `x-githost-pending: <route>`. apps/web/src/lib/pending-pages.ts lists 76, and
  test/pending-pages.test.ts holds it equal to the import graph, so the list only shrinks as areas port.
  RepoHeader is props-only (detail, openPulls). ui.test runs web in front with a stand-in auth
  (test/mock/auth.ts, from auth's fixtures); the gateway mock is out of the harness, and its files go
  when the last area ports. config/cf-build.ts: Astro builds in development mode locally, telemetry off;
  web's config is local unless the build names an instance (Astro hands every build and sync
  `production`).
- plat-web/6 (4a9e03e1 merge): web's code reads (src/lib/code/) over RepoService /code via
  CodeClient, and the code actions' answers typed in apps/engine/src/engine.ts. Not wired to pages.

## Code reads (agreed with plat-pack and plat-fetch, 2026-12-15)

- web owns the UI composition (the gateway's code/routes.ts) in src/lib/code/; rest owns v3.ts's
  GitHub shapes for api; whoever ports an engine action first types it in engine.ts.
- One /code call per read. The Repo DO resolves refs by name (`ref`, compare's `base`/`head`; absent
  means HEAD; 404 `{message}` "repository is empty" / "unknown ref X"), adds `ref` and `commit`,
  fills branch and tag tips, `default` and `protected`, joins `pushedBy` and `provenance`, and
  computes an archive's prefix. Streams carry `oid`, `size` and `ref`; archive takes `head: true`.
- web's own joins: emails→accounts (directory accountsByLogins), branch page→open pulls (collab),
  tag page→releases. Bounds: 1; blame 2; branches 3; tags 2.
- Moved URL: a README's raw image links go to `/<o>/<r>/raw?ref=…&path=…` (were /api/repos/…/raw).

## Raw bytes on the page host (platform-lead, plat-d1, 2026-12-15)

Raw now serves user bytes on the origin that holds session cookies. Every raw answer:
`Content-Security-Policy: sandbox; default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'`,
nosniff, CORP same-origin, `Vary: Cookie`, `Cache-Control: private` when the read carried a session
and `no-cache` when it didn't (the edge caches by extension and ignores Vary; the oid ETag makes it a
304). Edge caching for public raw only ever with purge on visibility change.
Type by extension only (png, jpeg, gif, webp, avif, ico; svg under the CSP); else text/plain, or an
octet-stream attachment for binary. Never from the bytes or anything the repository declares. A
signed-out read of a private repo is 404, like a missing one. The raw route (at the switch) never
sets, refreshes or drops a cookie and never redirects into the app, with a test then.

Later, the stronger answer: raw on its own host (as GitHub's raw.githubusercontent.com), so nothing
on the page origin is user bytes. It needs a second hostname in the router and a way to authorize
private reads there without the page's session cookie (a short-lived signed URL web mints, as the
image proxy does). Not now: the headers above close what matters, and a second host is a
deployment change (selfhost's DNS and TLS) that wants its own decision.

## Call map (2026-12-15, against project/platform 2bedcc7c and plat-git's reads)

Every web call (api.ts, collab.ts, adapters) checked against repo's and auth's routes. In short:
- **Covered by contract:** most of auth (sign-in, sessions, identities, sign-in settings, invites,
  OAuth request/consent, connections, tokens, agents, runners, budget, billing, plan usage), Tenant
  reach (org members, teams, grants, access, invitations), Inbox threads, mutes, watches, devices.
  Tenant, Inbox and RunnerQueue are contract only (their objects answer 503 today).
- **Blocks almost everything:** resolution. Web has logins and owner/name; every object is
  addressed by id. Need login→accountId, owner/name→repoId for signed-out viewers, repoId→full_name.
  Asked plat-git whether the D1 directory read covers it.
- **Missing, repo aspects (plat-actors):** RepoDomain's ASPECT_ROUTES is empty: collab, CI, protection,
  releases, record/board/decisions; page reads for issue, pull, triage; merge queue.
- **Missing, code reads (plat-pack):** refs, branches, tags, commits, tree, blob, readme, highlight,
  compare, blame, commit pulls, commit files, raw, archive.
- **Missing, Tenant/Inbox (plat-git):** front-callable repo create, team members, a repo's teams,
  invitee's received invitations, code/commit search, user messages (Inbox /deliver takes repo|auth
  only), repo log `before` (admin only).
- **Missing, auth (plat-retire):** agent restore, a session by id (renew, wake, stop, goal), rotate and
  end sessions, notices as a list, profile agent_owner/stopped.
- Partial fields and paging per area sent to each owner (2026-12-15). Web adapts page→cursor itself.

## Pending areas and their owners (2026-12-15, after piece 20)

What a pending page waits on before it ports, and who owns the missing reads:
- code pages (tree, blob, commits, compare, raw, archive): web's own (lib/code over /code, ready);
  RepoHeader's detail and openPulls from rest getRepo and plat-actors' open-pulls count.
- repo, user and org pages: rest (ready), then cursor paging per design-head's ruling.
- conversations (issues, pulls, merge box, files): collab-port / plat-actors; bodies via rest/bodies.
- dashboard and activity: plat-git's feed.
- runners and budget: plat-git.
- account settings: plat-retire; repo settings: plat-actors.
- sign-in pages (/signin, claim, username, signout, link): auth takes its own paths by route (the
  sign-in map above); web's pages carry sh-signin's changes when they port.
- CI, decisions, record: asking platform-lead for an owner.

## Open questions (sent 2026-12-14)

- **Shapes** (platform-lead, plat-fetch, plat-git, plat-actors): repo answers its Domains' own shapes;
  GitHub's belong to api. Web renders GitHub-shaped values today. Recommendation: the pure shaping
  (Domain value → GitHub JSON) lives in one shared package that api and web both import, so there's one
  copy, and web keeps its types.
- **Browser endpoints** (platform-lead, plat-md, design-head): web serves island reads and download
  links under its own paths, which changes some hrefs (nothing rendered).
- **Page reads** (plat-git, plat-record): repo's service scope hosts `GET /ui/v1/overview/...` and
  code home, composing Repo and engine reads in one request.
- **auth's session exchange and sign-in routes** (plat-retire, plat-record): what web calls with the
  cookie, and the list of public sign-in and OAuth URLs web forwards.

## Log

- 2026-12-14: inventory done; plan above. Starting piece 1 and 2, which need no contract.
- 2026-12-15: pieces 1-3. The cf move had left web's UI tests on wrangler dev, which web no longer
  installs; they now run the Build Output in one Miniflare (scripts/workers.ts). Next: the transport,
  area by area, against repo's contract (apps/repo/src/{repo,refs,ci,releases,webhooks,tenant,inbox})
  with fake Workers in web's tests.
- 2026-12-15: piece 4 (reserved names and sign-in sentences from auth's own lists). Call map done and
  gaps sent to owners (section above). plat-git's tenant/inbox/runner-queue clients and /reads routes
  landed on project/platform; web codes against those next, behind resolution.
- 2026-12-15: piece 4 is at c2195f540, with design-head's wording, signed off. Owners: protection,
  ci, releases and webhooks are plat-actors'; page reads, merge queue, record/board/decisions are
  collab's (asked collab-lead); overview and code-home page reads are plat-record's. Ref log must answer
  every reader (repo home and pulls list show it): asked plat-actors. For the transport switch, a
  `grant-stale` answer from repo means web re-verifies once and no more, with a test (architect's check 3).
- 2026-12-15: piece 5 (17a79f8ca): oxfmt on api.ts and signin.test.ts after the auth-routes-1 merge.
  Run root `lint` and `fmt:check` before every proposal. auth's gaps are all closed by plat-retire's
  auth-8: POST /restore; POST /session/wake; renew = POST /session {fresh:true}; stop and goal act on
  the agent's one live session (no by-id form); POST /tokens/:id/rotate; GET /notices (paged history);
  PublicView.ownerId and revokedAt (= stopped); plans and billing from /signin/info. login→accountId
  is the D1 directory read (plat-fetch's module), and owner/name for agents is the directory, then
  GET /agents/:name at the owner's Account. verify answers 401 `grant-expired`.
- 2026-12-15: piece 6, the code reads. Gaps closing: plat-git closed Tenant/Inbox gaps (team
  members, repo teams, received invitations, messages, invites as membership, team create, Mute
  label, device quiet/renews, marks with previous); plat-actors owns ref log (open to readers,
  `before`), refs and counts, commit pulls, POST /commits; collab owns page reads, merge queue,
  record/board/decisions; directory read is plat-fetch's `@githost/directory/read`
  (proposal/plat-fetch/directory).
- 2026-12-15: pieces 7 and 8 (raw isolation, generic CodeClient, no-cache). Next: Inbox's area
  (notifications, threads, mutes, watches, devices, marks) as functions over InboxClient, like
  src/lib/code/, ready for the switch; then Tenant's reach (orgs, teams, access, invitations).
  Still waiting on: lib (claims, for seals), plat-fetch's directory merge, plat-pack's packs-client.
- 2026-12-15: pieces 9 and 10. Decided (platform-lead): a client depends only on a structural
  DomainResponse lib declares, never a runtime's global Response, so clients typecheck in web's DOM
  build. Push device ids are b64url(SHA-256(endpoint))[16 bytes]; the Inbox checks the push-service
  allowlist (SSRF) and the cap. auth's clients (plat-retire, auth-clients-1) and plat-pack's
  packs-client land after lib-2; web's services/auth-client.ts goes then. GitHub-shaped areas go into
  @githost/rest (plat-fetch, notifications first); web's own: sessions, transcripts, runners, budget,
  sign-in settings, push (done), the feed.
- 2026-12-15: pieces 11 to 13. Decided: code reads join people through the directory, not Tenant
  (platform-lead: owners resolve names through @githost/directory/read). Rule (plat-fetch): users
  and orgs are found by login, following redirects and checking the id; an agent id (isAgentId) shown
  as `owner/name` is a Bot only when ownersOfAgents gives the same owner id as the login; anything
  else is shown as plain text. That's at most 2 D1 reads per page, and none without host noreply
  emails. Found on project/platform after lib-3: auth's account-domain still imports
  toHttpErrorResponse from @githost/lib/http-error, so root lint and check:workers fail. Reported to
  plat-retire. Next: auth's clients in web, replacing services/auth-client.ts.
- 2026-12-15: pieces 14 and 15. A CodeBytes that's the runtime's ReadableStream (a type guard, no
  cast) goes straight into Response. Web now calls auth only through auth's own clients. Left:
  test/mock/cloudflare-workers.d.ts (the api.ts mock), which goes with the gateway transport.
- 2026-12-15: grant refusals (platform-lead, after crossed messages): grant-pending is in repo's
  Refused (200, retryAfter) on RepoService, and lib's 503 HttpError elsewhere; web treats both
  alike. Surveys of what pages read, sent on: issue, pull and triage pages to collab-port (the
  timeline is a window: head, middle slice by offset, tail, total; counts in the list answer; the
  open-pull count on every repo header). User, org and repo pages vs rest-1 to plat-fetch:
  repoListShape lacks description and times, getRepo lacks grants, protected, plan_warnings and
  record, base role, team member counts, userOrgs role, agent tree, totals. Cursor-only paging
  replaces numbered pages on org lists, which design-head has been asked about before anything
  moves. Web's own to-dos: the renamed repo 301 on every repo page; role_name to web's role words.
- 2026-12-15, design-head on cursor paging: the org repositories, people, teams and your-orgs lists
  use the commit log's Previous/Next pair (lib/paging.ts Paged). The header count shows where rest
  gives a cheap total, with no number otherwise (never a guess or a page count). Previous is hidden on
  the first page and Next on the last, not disabled. Both keep the list's filters and search in the
  URL. Load more is only for one-way timelines and feeds. The role label mapping is approved. Ask for
  review when the first of the four moves (both engines, both widths).
- 2026-12-15, plat-fetch on rest's gaps: base role, members_count, the role filter, and created_at,
  role_name and permissions on list items are in rest-inbox (proposed). Waiting on Domains:
  protected_refs, the empty repo's null default_branch, list descriptions and times with sort
  (Tenant facts), userOrgs role, totals (members and teams only; repo lists get none, so their
  headers show no number), the agent tree. **Web composes, over the clients, around rest's
  getRepo:** grants[] or "hidden", plan_warnings, plan_page and `record`; the dashboard's last push,
  ref count and open reviews; the repositories shared with an agent.
- 2026-12-15, collab-port/2's page-read shapes (issue and pull PageRead, the timeline window, list
  counts) fit the pages. Asked of collab-port: cross-referenced sources (same repo joined, other
  repos as {repoId, number} named through the directory), handed_from on the handoff events,
  auto_merge_refused, removed_from_merge_queue's reason code and detail. Raised with platform-lead,
  no owner yet: (1) markdown body_html. The gateway's bodies.ts used linkFacts, an accounts lookup and
  one engine render, 3 calls a page; I recommend web compose it over a Repo linkFacts read and an
  engine markdown action on RepoService. (2) Agent owner/name from ids in one bounded read. The
  directory has no agent names, and auth costs one call per owner.
- 2026-12-15: markdown bodies (platform-lead): fronts compose, in @githost/rest. collab-port owns
  GET /issues/link-facts ({issues: [{number, pull}]}), plat-pack the markdown action (merged as
  plat-pack/20), plat-d1 routes it in RepoService. bodies.ts takes ports bound to the repo, not rest's
  Deps (plat-fetch may move them in). Waiting: the directory agents index (plat-fetch), for agent
  mentions. collab-port/2 now carries cross-ref sources, handedFrom, auto_merge_refused, and queue
  removal codes. Agent names (platform-lead): directory `agents` display index, written by auth only.
- 2026-12-15: for ids elsewhere in web (timelines, reviewers, assignees), plat-fetch's
  `namedByIds(r, ids)` gives {accounts, agents} in one batch (display only).
- 2026-12-15, auth's sign-in redirects (plat-retire, auth-signin-2): /signin/* is auth's in production,
  so at the switch web's /signin/username → /join (?provider&login&as[&error=invalid|taken|busy], form
  POSTs login to /signin/join), /signin/refused → /join/refused (?reason&provider&as), /signin/claim →
  /join/claim (POST /signin/claim with code; ?error=code|claimed|session|busy). /signin?error=<code>;
  /settings/sign-in?linked=<p> or ?error=linked|linked_other|linked_full|session. Provider buttons
  POST /signin/<provider> with next (intent=link for linking); sign-out POST /signin/out with next.
  Keep the default Referrer-Policy (cross-site POSTs are refused). Cookie githost_session /
  __Host-githost_session. Checked: web's sentences cover every code; refused reasons match. Asked for
  an exported const list of refusal reasons to test the refused page against.
