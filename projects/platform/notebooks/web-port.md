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
- plat-web/21 (5135bb799, proposed): the sign-in area on auth. /signin served (identify on the sign-in
  pages, token form over auth's POST /sessions, lib/services/token-signin.ts); auth's redirect
  pages move to /join, /join/refused, /join/claim (two-step claim, "Claim as X") and /join/link;
  sign-out posts to auth's /signin/out. routes.test holds auth's PUBLIC_ROUTES redirects to served
  web pages; it moved auth's claim landing to /settings/instance/sign-in?claimed=1 (plat-retire
  agreed). The setup's claim link is /join/claim?code=.
- plat-web/22 (merged): OAuth consent at /connect over auth's /service/oauth/request and /consent
  ("consent" claim); 410 says start again from the app; the client's name is text.
- plat-web/23 (merged): test/review-serve.ts, web with the stand-in auth (test/mock/auth-worker.ts),
  joining open and the claim unclaimed: every sign-in state, signed in and out, for review while
  serve:system has no D1 migrations (plat-md is fixing that). design-head signed the sign-in area
  and /connect on it (Chrome and WebKit, 1440 light and 390 dark), with two changes made in /25.
- plat-web/24 (merged): Settings → Connections over /service/connections ("connections" claim).
- plat-web/25 (merged): Settings → Sign-in methods (/service/signin/identities) and
  Instance sign-in (/service/signin/*, "admin" claim; invites named via locals.services.directory()).
  design-head's changes: no Sign in or Get started in the header across /join…, and "Go to Home".
- plat-web/26 (merged): `@githost/repo/repo-client` get (GET / → Repo.View). plat-actors owns it.
- plat-web/27 (merged with /28, 8003a9d22): the code pages on /code. commits, commit/[oid], blob, blame,
  branches and tags are served; PENDING is down to 62. What's new:
  - `lib/repo/read.ts`: readRepo costs 2 subrequests (the directory, then the view) and gives the
    gateway's RepoDetail with the default branch as a full ref. readRefs costs 2 (100 branches and
    100 tags).
  - `lib/repo/page.ts` repoPage: an old name redirects 301, and not-found goes through load().
  - `services.code()`: codeReads with the "code" claim. Its join is commitPeople. Every /code call
    is counted in the budget.
  - load() now reads lib's HttpError the same way as ApiError.
  - Raw and archive moved to `/<o>/<r>/raw?ref=&path=` and `/<o>/<r>/archive/<ref>.<zip|tar.gz>`.
    On those paths the middleware neither drops the session cookie nor sets the bookmark cookie.
  - ui.test runs the repo stand-in (test/mock/repo.ts and repo-worker.ts). It applies the
    directory migrations to web's local D1 and seeds acceptance/atlas (id 7).
  - Still to do: tree, the repo home (CodeHome needs log, pulls and propose) and compare (needs
    createPull and pulls from collab). GrantStale from /code is a 500 until the fresh-seal retry is
    wired.
- plat-web/28 (merged): "Merged in #n" from repo's pulls-by-commit; commit-pulls closed.
- plat-web/29 (11fa39c30, proposed): grant refusals, using lib/services/seal.ts and withGrant.
  Every call that carries a seal goes through services.withSeal. grant-stale gets one re-identify
  of the same cookie and one more call; later calls keep the fresh seal. branch-pulls is closed
  through pullsForHeads, which takes short names. The old gateway mock (test/mock/api.ts,
  collab.ts) is deleted, along with the ambient d.ts.
- plat-web/30 (29cb869d0, proposed): FEATURES removed (architect).
- plat-web/31 (ec7a3d1f2, on /29): when a ref picker is capped, its foot says "The first 100
  branches · View all branches" (design-head). design-head OK'd the raw and archive moves.
- Reviewed plat-md's web entry (no-router-3): www redirects only from www. + PUBLIC_ORIGIN's host.
- Owed to architect: list every page state with an owner for its seed, then retire the auth and
  repo stand-ins once ui.test can run on seeds against the real serve.

## GAPS (platform-lead, 2026-12-14)

Ported pages are served now. A join that no client answers yet is rendered absent through
`gap(id, absent)` in apps/web/src/lib/gaps.ts. test/gaps.test.ts checks three things: every use is
listed, every entry is used, and the table stays within a CEILING that only shrinks. GAPS and
PENDING must both be empty before the switch. A page goes to design-head once its gaps close.
Gaps as of /27, with the owner of each:

| gap | shown meanwhile | owner |
| --- | --- | --- |
| repo-inside | role label for a public repo's readers | plat-actors (Repo.View direct-grant flag) |
| repo-record | no Record tab | plat-actors |
| plan-warnings | no over-plan line | plat-actors |
| commit-checks | no checks on commits | plat-actors (CI) |
| watches | Watch never shows "watching" | plat-git |
| tag-releases | no release labels on Tags | plat-actors |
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
- CI: plat-actors (after the deleted-repository window and the merge path). Decisions, record,
  projects, board: collab-port (collab-lead's order: decisions, then record and projects, then
  watches).
- OAuth consent (/connect) and Settings → Connections: auth-oauth-1 is in (plat-retire's routes:
  GET /service/oauth/request?req= with S(web, "consent") → {clientId, clientName, redirectUri,
  scopes, resource} or 410 expired, shown as "this request expired, start again from your
  client"; POST /service/oauth/consent {request, approve} → {location}, a 303; /connect?error=
  invalid_client|invalid_request said plainly; GET /service/connections and DELETE
  /service/connections/:id with S(web, "connections")). clientName is a stranger's text: render
  as text, with the client's host and the redirect's origin beside it.


## Missing reads by owner (2026-12-15, plat-web)

Sources: apps/web/src/lib/api.ts, lib/collab.ts and the lib adapters calling `api.v3`/`v3read`/`v3send` (orgs, users, access, agents, tokens, sessions, protection), checked against what exists in the target: apps/repo route tables and `*-client.ts`, apps/auth routes.ts and clients, @githost/rest, @githost/directory/read. Pages are from the pending list in lib/pending-pages.ts. The /signin, /join and /signout pages (signIn, signOut, me) are left out because plat-web is porting them in the working tree right now.

### collab-port / plat-actors (issues, pulls, merge box, files changed, reviews)
- `assignees` (GET /api/repos/:r/assignees?q) → assignable-users list: login, id, type, kind; `q` narrowing; 100 a page. No route in issues-routes. pages: /[owner]/[repo]/issues, /[owner]/[repo]/issues/new. Status: missing
- `triageLists` (GET /api/repos/:r/issues/:n/lists) → the sidebar's labels, milestones and assignees, with the current picks, in one call. pages: /[owner]/[repo]/issues/[n], /[owner]/[repo]/pull/[n]. Status: partial (issues-client listLabels/pickLabels/listMilestones exist; no assignees list, no one-call bundle)
- `milestones` (GET /api/repos/:r/milestones?state&q) → a picker narrowed by `q`. pages: /[owner]/[repo]/issues, /[owner]/[repo]/issues/new. Status: partial (listMilestones has state and cursor but no `q`)
- `pullCommits` (GET /api/repos/:r/pulls/:n/commits?page) → a pull's commits, oldest first, paged (100), each with author and committer. pages: /[owner]/[repo]/pull/[n]/commits. Status: missing (no route in pulls-routes)
- `pullFiles` (GET /api/repos/:r/pulls/:n/files) → the files changed, with patch, status and counts; 100 a page; highlighted (`hl`). pages: /[owner]/[repo]/pull/[n]/files. Status: missing
- `mergePull` (PUT /api/repos/:r/pulls/:n/merge) → merge now: method, sha guard, title and message; answers merged sha or failure. pages: /[owner]/[repo]/pull/[n], /pull/[n]/files. Status: missing (merge-routes has only GET merge box and PUT/DELETE auto-merge)
- `enqueue` (PUT /api/repos/:r/pulls/:n/queue) → add to the merge queue with an expected head. pages: /[owner]/[repo]/pull/[n], /pull/[n]/files (via collab-forms). Status: missing
- `dequeue` (DELETE /api/repos/:r/pulls/:n/queue \| /auto-merge) → leave the queue or turn off auto-merge. pages: same as enqueue. Status: partial (merge-client disableAutoMerge covers auto-merge; the queue removal is missing)
- `mergeQueue` (GET /api/repos/:r/merge-queue?branch) → a branch's queue: entries, their groups and checks state. pages: /[owner]/[repo]/queue/[...branch]. Status: missing
- `applySuggestions` (POST /api/repos/:r/pulls/:n/suggestions) → commit suggested changes by comment id, as the caller. pages: /[owner]/[repo]/pull/[n], /pull/[n]/files. Status: missing
- code reads join `pullsForHeads` (lib/code/reads.ts CodeJoins) → the open pulls from up to a page of branch heads in one call. pages: /[owner]/[repo]/branches. Status: partial (pulls-client listPulls takes a single `head_ref`)

### collab-port (decisions, record, board)
- `record` (GET /api/repos/:r/record?project) → the record summary: projects, STATUS, open issues and decisions; 404 without `.githost/`. pages: /[owner]/[repo], /issues/[...path], /issues/new, /projects, /projects/[...path], /projects/[...path]/board. Status: missing
- `conversations` (GET /api/repos/:r/conversations?state&label&assignee&author&milestone&cursor) → issue files plus database issues together, with both state counts and a cursor. pages: /[owner]/[repo]/issues. Status: missing
- `fileConversation` (GET /api/repos/:r/conversations/file:<path>) → an issue file's conversation, entries and viewer's rights. pages: /[owner]/[repo]/issues/[...path]. Status: missing
- `commentOnFile` (POST …/conversations/file:<path>/entries) → comment committed as the caller. pages: /[owner]/[repo]/issues/[...path]. Status: missing
- `changeComment` on `file:<path>` (PATCH/DELETE …/conversations/:subject/entries/:entry) → edit or delete a file comment (a commit). pages: /[owner]/[repo]/issues/[...path]. Status: missing (the `issue:<n>` half exists, see Covered)
- `setFileState` (PATCH …/conversations/file:<path>) → close or reopen an issue file. pages: /[owner]/[repo]/issues/[...path]. Status: missing
- `promote` (POST …/conversations/file:<path>/promote) → a checklist item made a child issue file. pages: /[owner]/[repo]/issues/[...path]. Status: missing
- `openIssue` (POST /api/repos/:r/conversations) → an issue file in the project's folder where `issues:` is set, else a database issue; answers subject, commit and `similar`. pages: /[owner]/[repo]/issues/new. Status: partial (issues-client open covers the database case; the issue-file path and `similar` are missing)
- `newProject` (POST /api/repos/:r/projects) → `<parent>/<slug>/STATUS.md` in one commit. pages: /[owner]/[repo]/projects. Status: missing
- `board` (GET /api/repos/:r/record/board?project&due) → columns and cards. pages: /[owner]/[repo], /projects/[...path], /projects/[...path]/board. Status: missing
- `addColumn` / `renameColumn` (POST/PATCH …/record/board/columns[/:from]) → a schema commit (rename moves up to 50 issues). pages: /[owner]/[repo]/projects/[...path]/board. Status: missing
- `decision` (GET /api/repos/:r/decisions/<path>) → one decision file with the viewer's actions. pages: /[owner]/[repo]/decisions/[...path]. Status: missing
- `decisionsOn` (GET /api/v3/repos/:o/:r/decisions?state=open&for=@me&subject=n) → the open review or merge decision on a pull held by the viewer. pages: /[owner]/[repo]/pull/[n]. Status: missing
- `delegateDecision` / `answerDecision` (POST /api/v3/repos/:o/:r/decisions/:id) → delegate, or approve or give feedback (approve on a merge decision turns on auto-merge). pages: /[owner]/[repo]/pull/[n], /pull/[n]/files. Status: missing
- `askDecision` (POST /api/v3/repos/:o/:r/decisions) → ask someone to decide a merge. pages: /[owner]/[repo]/pull/[n], /pull/[n]/files. Status: missing
- `decisionsAsked` (GET /api/user/decisions?state=open) → decisions asked of the viewer across repos: repo, path, title, for, asked_by, options, recommend. pages: /. Status: partial (Inbox listInboxDecisions exists, but nothing feeds it until the record exists: it's fed by POST /feed from Repo's record; web joins repo names through the directory)

### plat-actors (CI, repo settings, create/delete, releases, protection)
- `ci.workflows` (GET /api/v3/repos/:o/:r/actions/workflows) → workflows, 100 a page, total_count. pages: /[owner]/[repo]/actions. Status: missing (apps/repo/src/ci/ci.ts has types only, no routes or client)
- `ci.runs` (GET …/actions/runs or …/workflows/:id/runs; actor, branch, status, event, page) → runs and total_count. pages: /[owner]/[repo]/actions. Status: missing
- `ci.run` (GET …/actions/runs/:id) → one run, including head_sha. pages: /[owner]/[repo]/actions/runs/[id], /actions/jobs/[id], /[owner]/[repo]/runs/[id] (via v3). Status: missing
- `ci.jobs` (GET …/actions/runs/:id[/attempts/:a]/jobs) → jobs with steps, 100 a page. pages: /[owner]/[repo]/actions/runs/[id]. Status: missing
- `ci.job` (GET …/actions/jobs/:id) → one job. pages: /[owner]/[repo]/actions/jobs/[id]. Status: missing
- `ci.log` (GET …/actions/jobs/:id/logs, text) → the whole log, or the first live page and whether it's complete. pages: /[owner]/[repo]/actions/jobs/[id]. Status: missing
- `ci.live` (GET …/actions/jobs/:id/logs/live?after) → the next live log page. pages: /[owner]/[repo]/actions/jobs/[id]. Status: missing
- `ci.rerun` / `ci.rerunFailed` / `ci.cancel` / `ci.approve` (POST …/actions/runs/:id/{rerun,rerun-failed-jobs,cancel,approve}) → run controls. pages: /[owner]/[repo]/actions/runs/[id]. Status: missing
- `ci.checkRuns` / `ci.checkRunsPage` (GET …/commits/:ref/check-runs?sort=state&page) → check runs, latest per name, failing first, 100 a page. pages: /[owner]/[repo]/pull/[n], /commit/[oid]; also `jobNames` with filter=latest on /settings/branches/[...pattern]. Status: missing
- `ci.checkAnnotations` (GET …/commits/:sha/check-annotations) → annotations by path and line, the first 100, plus `dropped`. pages: /[owner]/[repo]/pull/[n]/files. Status: missing
- `ci.commitStates` (GET …/actions/commit-states?sha=a,b,…) → rolled-up check state for up to 100 commits. pages: /[owner]/[repo]/commits, /commit/[oid], /pull/[n]. Status: missing
- `ci.status` (GET …/commits/:ref/status) → combined commit status. pages: /[owner]/[repo]/commit/[oid], /pull/[n]. Status: missing
- `releases` (GET /api/v3/repos/:o/:r/releases, html+json) → releases newest first, drafts for writers, `body_html`, paged. pages: /[owner]/[repo]/releases. Status: missing (releases.ts has types only)
- `releaseByTag` (GET …/releases/tags/:tag, html+json) → one release, drafts for writers. pages: /[owner]/[repo]/releases/tag/[...tag]. Status: missing
- code reads join `releasesForTags` (lib/code/reads.ts CodeJoins) → releases of a page of tags in one call: tag, id, name, prerelease. pages: /[owner]/[repo]/tags. Status: missing
- `readRule` / `writeRule` (GET/PUT /api/v3/repos/:o/:r/branches/:pattern/protection) → read and write a branch protection rule. pages: /[owner]/[repo]/settings/branches/[...pattern]. Status: missing (protection.ts and protection-sql.ts exist; no route or client)
- `createRepo` (POST /api/v3/user/repos \| /orgs/:o/repos) → create a repository. pages: /new. Status: partial (RepoService POST /repos route accepts web `create`; no client function)
- `deleteRepo` (DELETE /api/repos/:r) → 204; 422 for acceptance; 503 with Retry-After. pages: /[owner]/[repo]/settings. Status: partial (Repo DELETE / route exists; no client function)
- `setVisibility` / `setAbout` (PATCH /api/v3/repos/:o/:r) → visibility, description, homepage, topics. pages: /[owner]/[repo]/settings. Status: partial (Repo PATCH / route exists; no client function)

### plat-pack (code reads)
Shared blocker: web's lib/code/reads.ts already implements every read below against `@githost/repo/packs` CodeClient (RepoService POST /code/:action). But RepoService (apps/repo/src/service.ts) only routes `git` and `repos`, there's no `/code` in SERVICE_ROUTES, and nothing implements CodeClient except a test fake.
- `commits` (GET /api/repos/:r/commits?ref&limit&after) → engine `log`. pages: /[owner]/[repo]/commits, /tree, /releases/tag/[...tag]. Status: partial (no /code route)
- `history` (GET /api/repos/:r/commits?path&cursor, Link next) → engine `history`. pages: /[owner]/[repo]/blob, /commits, /tree. Status: partial (no /code route)
- `commit` (GET /api/repos/:r/commits/:oid?hl) → engine `commit`, diff included. pages: /[owner]/[repo]/commit/[oid]. Status: partial (no /code route)
- `tree` (GET /api/repos/:r/tree?ref&path&limit) → engine `tree`. pages: /[owner]/[repo]/tree. Status: partial (no /code route)
- `readme` (GET /api/repos/:r/readme?ref&path) → engine `readme`; null when there's none. pages: /[owner]/[repo], /blob, /tree, /decisions/[...path], /projects/[...path]/board. Status: partial (no /code route)
- `blob` (GET /api/repos/:r/blob?ref&path) → stream `blob`. pages: /[owner]/[repo]/blob, /blame, /decisions/[...path], /projects/[...path]/board. Status: partial (no /code route)
- `highlight` (GET /api/repos/:r/highlight?ref&path) → engine `highlight`. pages: /[owner]/[repo]/blob, /blame. Status: partial (no /code route)
- `compare` (GET /api/repos/:r/compare?base&head&page&hl) → engine `compare`. pages: /[owner]/[repo]/compare. Status: partial (no /code route)
- `blame` (GET /api/repos/:r/blame?ref&path&ranges) → engine `blame`, plus directory people. pages: /[owner]/[repo]/blame. Status: partial (no /code route)
- `branches` (GET /api/repos/:r/branches?page&per_page) → engine `branches`, plus the pulls and people joins. pages: /[owner]/[repo]/branches. Status: partial (no /code route; pullsForHeads is collab's, above)
- `tags` (GET /api/repos/:r/tags?page&per_page) → engine `tags`, plus releasesForTags. pages: /[owner]/[repo]/tags. Status: partial (no /code route; releases are plat-actors', above)
- raw and archive (gateway raw and archive downloads) → streams `blob` and `archive`. pages: the blob page's raw and download links. Status: partial (no /code route)
- `searchCode` (GET /api/v3/search/code, text-match) → code search with text matches, paged. pages: /[owner]/[repo]/search. Status: missing
- `commitFiles` (POST /api/v3/repos/:o/:r/files) → a commit as the caller from {path, content, base} edits; 409 on a stale base; answers commit sha and new blobs. pages: /[owner]/[repo]/decisions/[...path], /projects/[...path]/board. Status: missing (git receive/commit only accepts the `git` service's `push`). Owner unclear: it's a code write the record pages use, so it may be collab-port's.

### plat-git (feed, activity, runners, budget, Tenant/Inbox, repo log)
- `log` (GET /api/repos/:r/log?limit&before) → the push log: LogEntry (agent, ref, old/new, at). pages: /[owner]/[repo], /log, /pulls, /tree. Status: partial (Repo GET /log route exists; no client function)
- `events` (GET /api/events?after&limit&last&before&repo&types) → the dashboard feed: forward and newest-before paging, one-repo filter, type filter. pages: /, /activity, /agents, /repos. Status: partial (reads-client `events` does cursor, limit and wait only: no repo or type filter, no newest-before; Repo GET /events has no client)
- `activity` (GET /api/agents/:name/activity?after&last&before&limit) → one agent's events across the tenants it acts in. pages: /agents/[...name], /agents/[...name]/sessions/[id]. Status: partial (tenant-client feedEvents takes `actorId` per Tenant; no merge across tenants, no newest-before)
- `reviewIndex` (GET /api/pulls?state&order&limit&after&repo) → pulls across readable repos; order recent or waiting; one-repo filter. pages: /, /pulls. Status: partial (reads-client `reviews` has filter, state and cursor; no `order=waiting`, and the merged read has no repoId (tenantReviews does))
- `watches` (GET /api/v3/repos/:o/:r/watches) → the viewer's watches in one repository. pages: /[owner]/[repo], /blob, /tree, /projects/[...path], /watch. Status: partial (inbox listInboxWatches pages through all of them with no repo filter)

### plat-retire (auth)
- `agents` (GET /api/agents?org; also /api/v3/user/agents and /orgs/:o/agents with session and budget) → principals with kind, createdAt, revoked, admin, repos/reposCount/reposMore, and each agent's live session and budget. pages: /agents. Status: partial (agents-client listAgents gives names; the per-agent repos need a Tenant reach join, and session and budget mean one getSession and getBudget per agent)
- `agent` (GET /api/agents/:name) → one Principal with its repos. pages: /agents/[...name]. Status: partial (resolveAgent and getAccount exist; repos grants missing)
- `rotateToken` (POST /api/principals/:name/token) → a new token for the principal; the old one and every session end. pages: /agents/[...name]. Status: partial? (credential-client rotateToken works by tokenId; I found no principal-wide rotate)
- `revokeToken` (DELETE /api/principals/:name/token) → no token works for the principal any more; history stays. pages: /agents/[...name]. Status: partial? (agents-client revokeAccount revokes the account and the agents it made, which is wider than revoking tokens; I found no tokens-only revoke)

### plat-fetch (rest and directory shapes)
- `repos` (GET /api/repos) → the viewer's repos with role, defaultBranch, createdAt, updatedAt, lastPush {agent, ref, at}, refs count and openReviews. pages: /, /repos, /search. Status: partial (reads-client `repos` gives RepoEntry: name, owner, visibility, createdAt, role; the rest is missing)
- `repo` (GET /api/repos/:r) → RepoDetail: permissions, role, visibility, protected, grants, record presence, plan_warnings. pages: every /[owner]/[repo]/… pending page. Status: partial (rest getRepo gives the GitHub shape plus protected patterns; grants, record flag and plan_warnings are missing; rest's RepoPort waits on a Repo client file)
- `searchRepos` (GET /api/v3/search/repositories?q&sort&page) → repos with total_count, paged. pages: /search. Status: partial (reads-client `search` takes q, cursor and limit: no sort, no total, no page numbers)
- `searchIssues` (GET /api/v3/search/issues?q&sort&page) → issues and pulls across readable repos, or in one repo. pages: /search, /[owner]/[repo]/search. Status: missing
- `searchCommits` (GET /api/v3/search/commits?q) → commit search in a repo. pages: /[owner]/[repo]/search. Status: missing

### Covered: web's to wire
- `signInInfo`, `identities`, `unlinkIdentity`, `signInSettings`, `setJoinPolicy`, `setInstanceName`, `invite`, `uninvite` (/api/signin, /api/me/identities, /api/admin/…) → auth service-client getSignInInfo, listIdentities, unlinkIdentity, getSignInSettings, setSignInPolicy, setInstanceName, createInvite, deleteInvite; pages: /-/front, /settings/sign-in, /settings/instance/sign-in. Status: exists
- `oauthRequest` / `oauthConsent` (/api/oauth/request, /api/oauth/consent) → service-client getOAuthRequest, consentOAuth; pages: /oauth/consent. Status: exists
- `connections` / `revokeConnection` (/api/user/connections) → service-client listConnections, disconnect; pages: /settings/connections. Status: exists
- `billing.view` / `checkout` / `portal`, plus v3 /user/plan and /orgs/:o/plan → plan-client getBilling, startCheckout, openBillingPortal, getPlanUsage; pages: /settings/billing, /orgs/[org]/settings. Status: exists
- v3 GET and PATCH /user (profile) → account-client getAccount, updateProfile; pages: /settings/profile. Status: exists
- tokens (v3 /user/tokens, /users/:agent/tokens: list, create, revoke) → credential-client listTokens, createToken, revokeToken; pages: /settings/tokens, /agents/[...name]. Status: exists
- agents admin (v3 /user/agents, /orgs/:o/agents: list, create, revoke, restore) → agents-client listAgents, createAgent, revokeAccount, restoreAgent; pages: /settings/agents, /orgs/[org]/agents. Status: exists
- sessions (v3 /users/:agent/sessions: list, start, goal, renew, stop, wake) → session-client listSessions, getSession, startSession (renew is `fresh`), setSessionGoal, stopSession, wakeSession; pages: /agents/[...name], /agents/[...name]/sessions/[id]. Status: exists
- `v3text` transcript (/users/:agent/sessions/:id/transcript) → session-client getTranscript; pages: /agents/[...name]/sessions/[id]. Status: exists
- budget (v3 /users/:agent/budget GET and POST) → budget-client getBudget, fundBudget; pages: /agents/[...name]. Status: exists
- runners (v3 /user/runners, /orgs/:o/runners: list, get, register, capacity, remove) → runner-client listRunners, getRunner, registerRunner, setRunnerCapacity, removeRunner; pages: /settings/runners[/[id]], /orgs/[org]/settings/runners[/[id]], /agents/[...name]. Status: exists
- `notifications.list` / `thread` / `read` / `done` / `readAll` / `mute` (/api/v3/notifications…, /repos/:o/:r/notifications) → @githost/rest listNotifications, repoNotifications, getThread, markThreadRead, markThreadDone, markAllRead, markRepoRead, setThreadSubscription; pages: /notifications, /notifications/[id]. Status: exists
- `notifications.notices` and a notice thread (/api/v3/user/notices) → plan-client listNotices, getNotice; pages: /notifications, /notifications/[id]. Status: exists
- `notifications.message` (POST /api/v3/users/:login/messages) → inbox-client message; pages: /notifications/[id]. Status: exists
- `mark`, `pushInfo`, `pushDevices`, `addPushDevice`, `updatePushDevice`, `removePushDevice`, `testPushDevice` → already in web's lib/inbox/push.ts (inbox-client); pages: /seen, /settings/notifications, /settings/notifications/renew. Status: exists
- `myWatches` (/api/v3/user/watches), `putWatch` / `unwatch` (…/watches/:id) → rest listWatches; inbox-client putWatch, deleteWatch; pages: /settings/watching, /settings/notifications, /[owner]/[repo]/watch. Status: exists
- `mutes` / `unmute` (/api/v3/user/mutes) → rest listMutes, deleteMute; pages: /settings/notifications. Status: exists
- orgs reads (v3 /orgs/:o, /orgs/:o/members, /orgs/:o/teams; `myOrgs` /api/me/orgs) → rest getOrg, orgMembers, orgTeams, userOrgs; pages: /[org], /orgs, /orgs/[org]/*, /new, /[owner]/[repo]/settings/access. Status: exists
- users reads (v3 /users/:login, /users or /orgs/:x/repos) → rest getUser, userRepos, orgRepos, accountRepos; pages: /[org], /agents/[...name]. Status: exists
- org admin writes (base role, memberships, teams, team members, team repo grants; v3 /orgs/:o/…) → tenant-client putBase, putMember, createInvitation, deleteMember, createTeam, deleteTeam, teamMembers, putTeamMember, deleteTeamMember, putTeamGrant; pages: /orgs/[org]/settings, /orgs/[org]/teams. Status: exists
- org and repo invitations (v3 /orgs/:o/invitations, /repos/:o/:r/invitations, /user/memberships/orgs, /user/repository_invitations) → tenant-client invitations, deleteInvitation, receivedInvitations, acceptInvitation; pages: /orgs/[org]/settings, /orgs/[org]/invitation, /[owner]/[repo]/invitations, /[owner]/[repo]/settings/access. Status: exists (invitations has no repo filter; web narrows them itself)
- `people` and collaborators (v3 /repos/:o/:r/collaborators?affiliation=all\|direct; PUT/DELETE …/:login) → tenant-client people (`via`), putAccess, deleteAccess; pages: /[owner]/[repo]/people, /settings/access. Status: exists
- repo teams (v3 /repos/:o/:r/teams; PUT/DELETE /orgs/:o/teams/:t/repos/…) → tenant-client repoTeams, putTeamGrant, deleteTeamGrant; pages: /[owner]/[repo]/settings/access. Status: exists
- `loadAbout` (v3 GET /repos/:o/:r) → rest getRepo; pages: /[owner]/[repo]/settings. Status: exists
- `refs` (GET /api/repos/:r/refs) → refs-client list; pages: /[owner]/[repo], /blame, /blob, /commits, /compare, /pulls, /settings, /tree. Status: exists
- `commitPulls` (GET /api/v3/repos/:o/:r/commits/:oid/pulls) → pulls-client commitPulls; pages: /[owner]/[repo]/commit/[oid]. Status: exists
- `pulls`, `pull`, `pullPage` (+ merge box), `createPull`, `setDraft` → pulls-client list, get, page, open, edit; merge-client readMergeBox; pages: /[owner]/[repo], /pulls, /compare, /tree, /pull/[n], /pull/[n]/commits, /pull/[n]/files. Status: exists
- reviews: `submitReview`, `startPending`, `addPendingComment`, `submitPending`, `deletePending`, `editReview`, `reviewComments`, `reviewComment`, `replyReviewComment`, `editReviewComment`, `deleteReviewComment` → pulls-client submitReview (no event starts a pending one), addPendingComment, submitPending, discardPending, editReview, listLineComments, commentOnLine (inReplyTo), editLineComment, deleteLineComment; pages: /[owner]/[repo]/pull/[n], /pull/[n]/files. Status: exists
- `mergeWhenReady` (PUT …/pulls/:n/auto-merge) → merge-client enableAutoMerge; pages: /pull/[n], /pull/[n]/files. Status: exists
- `issuePage`, `issueComment`, `updateIssue`, `createIssue`, `labels`, `react`, `changeComment` on `issue:<n>` → issues-client page, commentOn, edit (plus label and assign), open, listLabels/pickLabels, react (pulls-client reactOnLine for review comments), editComment, deleteComment; pages: /[owner]/[repo]/issues, /issues/[n], /issues/new, /pull/[n], /pull/[n]/files. Status: exists

No page calls these, so drop them rather than port them: `issues`, `issue`, `issueComments`, `issueEvents`, `pullReviews`, `updatePull` (only `setDraft` is used), `decisionsForMe`, `unreadCount`, `anonymousPageView`.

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
- 2026-12-15, piece 32 (proposal/plat-web/32, plat-web): `pnpm code:seed` (scripts/seed-code.ts)
  builds the code pages' states through the acceptance interface and git alone, so they're the same
  on main and the target: atlas (60 dated commits, README and PNG, agents/builder-1/csv, docs/folding,
  a long feature/ branch, 120 topic branches, v0.1 and annotated v0.2, a pull request via POST
  .../pulls) and empty. seed.json names each agent's `login`, found by signing in: `<name>` on main,
  `acceptance-agents/<name>` on the target, which serves no GET /api/v3/user.
  Checked on serve:system (project/platform + plat-git repo-export-1 + plat-fetch rest-v3-1 + /32),
  signed in: commits, branches (and page 2), tags, blob, plain, blame, raw, archive and empty's
  branches all 200 with the right h1, 3–11 subrequests, nothing pending; the capped picker line
  shows; strangers get 404 on a missing repo and on the private atlas. A 500 seen earlier came from a
  tree switched mid-build, not the code. The target needs repo-export-1 to render at all. To get a
  session on the target: POST /signin (name, token, origin header) → 303 with githost_session.
- 2026-12-15, reviews: web-home/1 (rest(on) per seal) and /2 (/seen, markFeedSeen on viewerId),
  web-account/2 (orgs, people, teams; Tenant and auth clients direct, because rest's shapes drop role
  and display name; keyed Pagination with ?trail=) approved. web-collab/1–2 under review.
- 2026-12-15, pieces 33–40 and main fixes (plat-web). Landed on project/platform:
  - /34: code pages date a commit by its committer date, never the push. The commit page reads
    "Authored by X on Dec 6 · committed Dec 8", then "Pushed by builder-1 on Dec 8, verified" (gap
    commit-push-ref).
  - /35: the stand-in repository acceptance/legacy (a history pushed in one go). relative() past a
    month gives the site's short date ("Oct 6", with the year when it isn't this one). Blame leads with
    the author and says "pushed by X" only when the pusher is someone else.
  - /37: CommitWho reads author · date · pushed by.
  - /38, /39: hover text reads as people read dates, "Dec 3, 2026, 14:03 UTC" (format.ts moment()), on
    every Time and in ActivityFeed. `datetime` keeps ISO. absolute() is gone.
  - /40: web's BUDGET is 20, set by Home: 8 to start, 4 older feed pages back to the marker
    (feed-depth-1), the names (2), up to 5 merge boxes, and 1 spare. At 16 the feed's depth gave way on
    ordinary Homes. Each page's own count is still held by its ceiling.
  On main: main-public-3 (tests/web fixes), main-dates and main-hover (the same date rules), and
  main-grace (a stale "for grace" check after design-system moved it into profile-owner).
- 2026-12-15, reviews (plat-web), all signed, merged or with their owners:
  - web-home: /6–/10, /12 (a raw job log route), /13 (feed payloads, a merge's push folded into it,
    agentShown).
  - web-collab: /4–/13. Projects board, list and overview; queue places; the wait line compares full
    logins and only shows the short name (WaitInput.authorShown); a pull's files and commits name the
    pull for a fork's packs; a queued pull's own page from queueEntry, dequeue by the entry's
    enqueuer as main.
  - web-account: /7–/14. Users and agents; the session page (chunks cut at a newline, the current
    session = live && not renewed, the tail from the page's own cursor); the Users list from
    /reach/users merged with site admins and cut at the page; profiles (revoke cascades, design-head's
    copy; the admin's sign-out everywhere).
  Patterns found more than once, worth checking in any port: a shortened agent name used where
  identity is compared; counts that miss a retry; a live tail started from "" rather than the page's
  own cursor; a filtered page that reads empty while a cursor remains; a gap removed while main still
  showed the thing to some viewers.
- 2026-12-15, next (plat-web; platform-lead assigned): the code pages still PENDING. Order: the
  Overview and /tree (proposal/plat-web/41, in progress), then /log and /compare, then releases,
  releases/tag and organizations/new. Found: refs-client's logBefore closes recent-pushes. repo's
  /code doesn't serve the engine's tree-commits, so each entry's last commit waits on a gap. Then the
  jsdom axe failure on /search?type=issues, which is on the tip without anyone's change.
- 2026-12-15, later (plat-web):
  - /41, /43, /44 merged. The Overview and /tree are on repo's ref log and refs counts. Each row's last
    commit comes from repo's /code treeCommits, which wraps the engine's tree-commits: it scans up to
    5000 commits and 1000 names. An entry the scan doesn't reach reads a quiet "older", with
    "Last changed before the newest N commits on this branch" as its title. Gaps closed:
    recent-pushes, tree-commits, ref-counts. port-review signed the Code front page and src.
  - /45 merged: the Overview's Recent activity and Open pull requests name an agent "builder-1" (Who
    saidFor), as main did. Port-review's last note on /41.
  - /42, /log on repo's clients: on RefsClient.logBefore; kept tips through keptName; restore through
    kept.ts's repoRestore, with repo's 403 "protected" shown as 422. /compare stays PENDING
    deliberately. Main's compare moved on while the port was underway (?commits= paging, ?file=, the
    too-large box), so porting the old page would be a regression. It is ported from main's current
    version after the next main→platform sync.
  - Reviews: web-account/15 (org description, the admin's every-person list) merged before my review.
    It reads right, with two orphaned doc comments. plat-git agents-everyone-2 was also merged before
    review. Its admin agents list shows bare names, where main showed joined, "In N repositories" and
    revoked. platform-lead asked plat-git to fill them in or narrow admin-principals back (-3/-4).
  - /42 merged (673d95ed0) with port-review's nit: the ref log's Who column and the restore confirm
    read "builder-1" (Who saidFor), as main. organizations/new was ported by someone else
    (2c8d8381c), so PENDING_PAGES holds only /compare, which waits for main's compare (65fe8252a,
    one diff budget and compare's states) to be synced into project/platform.
  - /46 merged (abd2bf107), rev-authority W1: readRepo answered an old name's redirect before repo
    was asked, so a stranger to a renamed private repository learned its new name. Repo answers
    first now, as REST's getRepo does. The stand-in directory has old-atlas (301 for ada) and
    hopper/secret-diary (404 for ada and signed-out). Any new name-to-something answer must ask the
    resource's owner before it says anything about the name.
  - Reviews: web-account/16 and /17 (org description in the profile card; the mark tops out with the
    name on phones), plat-git agent-facts-1 (agents' joined and revoked in the directory;
    admin-principals narrowed to the counts). All approved.
  - The "axe" sweep's failures are mostly pages that fail to render, not axe findings: its h1 check
    reports "Page not found" or "Something went wrong". Branches and Tags were the stand-in missing
    /refs/kept, fixed by plat-actors' stand-in-kept-1. Read the sweep's h1 lines before chasing axe.
- 2026-12-15, parity (plat-web): rev-authority's rows for web, in /48 (merged), and G-164 in /49
  (merged).
  - Form writes: every web request but GET/HEAD is verified with a write meter (core 1 and the
    secondary write limit; identity.ts pageMeter). Before /48, web's writes were charged nothing.
    A-49, A-146, A-159, A-195 and A-571 are *declined* as parity. Main charged each gateway call
    its UI made; web charges once per post, at verify, before the page runs. Per-write parity
    would need a per-form table, or a charge at each write call. That's platform-lead's call if
    it's ever wanted.
  - The AnonLimiter fails closed now (429, Retry-After, the address not held), as main's did. The
    sign-in pages (/signin, /join/*) are charged to the address (A-117); they're kept out of the
    profile cache, which keys on `read`, not `charged`.
  - Runners (A-200, A-201): nothing constructed a runner's RunnerQueue, so a runner registered from
    web had none. Register constructs it, capacity sizes it, remove revokes it. runnersPost is 2.
  - Home (A-566): one readable read, by id, drops decision cards from repositories the viewer lost.
    Home now uses BUDGET's spare: 20 of 20 at worst, and the feed's depth gives way first.
  - G-164 (G-release-25): a private release asset's browser link stays 404 to a token. web takes
    only the session; api's asset URL serves tokens, as GitHub directs.
  - Every row that cites `system` carries an `anchor` since parity-4. Rebase onto the tip and run
    `node --test test/gaps.test.ts` before sending.
  - Still mine: /compare, after main's compare (65fe8252a on) is synced into project/platform.
- 2026-12-15 (plat-web), the last round before the switch: /compare, then the last three gaps.
  githost's main is where everything lands now; project/platform is retired.
  - /compare (/51, merged): main's page on repo's clients. Its "Load diff" and "more than N files"
    need the engine half of main's 65fe8252a (plat-pack /116, merged). /51 dropped compare's `path`
    in web's code reads (lib/code/reads.ts), so ?file= listed every file: fixed in /53 with a ui
    case. A spread `...(file ? { path } : {})` escapes TypeScript's excess-property check, which is
    how it got past tsc.
  - uploading-assets (/52, merged): repo's release reads list an uploading asset to a writer only
    (the write answer they already have); the release page shows it as "Uploading", no link. Main
    listed it to everyone as a link that 404'd.
  - agent-repos: /agents names each of the owner's agents' repositories again, from the Tenant's
    /feed/agents (the call web already made), as main did, at most 10 and "and more". An agent's own
    page keeps its repositories from anyone but the agent, its chain and its home's owners: A-721,
    "different (stronger)", platform-lead's call. Opening it would have shown strangers the agent's
    role on public repositories.
  - admin-principals (/53): directory 0008 adds agents.repos, like main's account_reach. The home
    keeps it: triggers on every row the count reads (views 0008) mark the agent, and
    views/agent-reach writes a page of the home's own agents in one D1 batch. Triggers rather than
    calls at each write site, because there are a dozen write sites and a new one would otherwise
    have to remember.
  - The gaps left in lib/gaps.ts are others': code-search, ci-live, and the parity inventories.
  - /53 first failed config/check: repo may not import @githost/directory/accounts, because auth's
    `agents` table has one writer. The counts live in `agent_reach`, repo's own table (written
    through @githost/directory/repos), and the administrators' list joins the two by id and owner.
  - /54, merged in main d1a64ea33: design-head's and port-review's six gaps against old main
    (capitalized states, the revoked agent's Session block, a revoked token's line, short names in
    timeline sentences, old main's "As the commit claims / As the host recorded" commit lines with
    Time's "moment" format back). "joined Jan 1" was only the stand-in directory's seed.
    astro-check is at 0 again: web's DiffFile and Compare take the engine's `| undefined`. Run
    astro-check (apps/astro-check, node check.ts), not only tsc, on .astro changes. It caught what
    tsc missed.
  - The 429 crash: a limited session reached /429 before locals.services existed, and the
    header threw, so workerd sent no response. Services are now set before that return.
    LIMITED_SESSION in the stand-in holds it.
- 2026-12-15, the web suite on the system (plat-web). This round: /55 (two axe fixes) and /56 (three
  commits, to be re-cut after the history rewrite). Full run on main cd2123664: 62 pass, 71 fail,
  as plat-webhooks found. Mine, fixed and checked on serve:system with WEB_ONLY:
  - `/<org>` was 404 to an outside collaborator. repo's `members/which` answers 404 to anyone
    outside the org (TenantAuth.requireInside), and readOrgOf let that throw. It now means "not a
    member". The stand-in can't show this (its ada is the org's owner); only the system run can.
  - A reader's triage and close reasons: repo's issue viewer sends its own hint, and abilities() put
    it first. Web's role-rule sentence now comes first whenever that rule refuses as well.
  - /settings/sign-in 500 and /settings/connections 403: auth's signin and oauth service routes
    took only `for` claims, and web always sends `on` the seal. Fixed in auth with
    route-guard.personActedFor. auth's fixtures had modeled web as `for`, which is how the
    mismatch got past its tests.
  - design-head's follow-ups: the sidebar's Assignees show an agent's short name, a
    cross-reference with no known actor reads "Mentioned in …", and the stand-in's pushes carry
    their ref ("pushed by builder-1 to main").
  - Test-side (sent to plat-webhooks): flat agent names (/agents/builder → 301), /signout rather
    than /signin/out, repositories ada isn't granted (blank, brd), main-only API routes, and
    /oauth/consent. auth owns /oauth/* at the apex; web's consent page is /connect.
  - The server log has no Workers' console output and Astro's 500 page swallows the exception. To
    see a 500's cause on the system, have the check print the page's `.err-msg` text (500.astro
    shows the error's message).
  - Not recorded anywhere: creating an agent or a runner shows its first token in the POST's
    response (web-account's design), where old main redirected to tokens?for=. Raised with
    platform-lead for a parity row.

## The release pages (plat-actors, 2026-12-15)

/[owner]/[repo]/releases and /releases/tag/[...tag] are on repo's releases client: proposal
releases-pages-1, `lib/repo/releases.ts`. Worst-case subrequests: list 7, release 8.
- The list pages by cursor (?before=), as repo reads it.
- Asset downloads: GitHub's browser_download_url, /<owner>/<repo>/releases/download/<tag>/<name>,
  had no server once the gateway went, so web serves it (`releases/download/[...path].ts`, 4
  subrequests).
- A service binding's response has immutable headers, so a route that returns one (and goes
  through the middleware) copies them into a new Response. The tell: the 500 page reports "Can't
  modify immutable headers". ui.test captures worker logs without printing them, so the 500 page's
  own message is the quickest place to read an error.
- repo's downloadAsset lives in releases-download-client.ts, so web can import it without the
  upload's FixedLengthStream global, which web's tsc doesn't know.

## After the port: access, tokens, reach and an agent's grant (plat-web, 2026-12-15)

**Landed on main:** the Access panel (/63, batch three), Settings › Tokens for an organization's
agents (/64, batch four, e07d8be0c).

**Proposed, in this order:** /65 (an administrator's sign-in links; why a token's session can't link
a provider; what "No expiration" means), /66 (no page calls /api from the browser), port-backup-auth's
agents-write-1, /67 (an agent's grant page). Each passes land.ts --dry-run. Their tests had not run
since the rebase on batch four when this was written: the machine was being kept quiet.

What was decided, and why:
- **A browser never calls /api.** The api Worker reads a bearer, not the session cookie, so such a
  call is a 401 or 404 on every real deployment. A page's script asks web's own `/-/read/…`. The last
  ones were the reach hint (now /-/read/reach), ActivityFeed's unused fallback (gone) and a link to a
  tree listing api doesn't serve (gone). The live job log is plat-record's.
- **What two fronts judge lives in @githost/rest.** The reach judgment moved there from api, and takes
  each front's own claims. `POST /reach/roles` used to bound its answer only when the caller was api:
  adding web to its accepts alone would have shown web every role. Now only repo's own claim gets the
  whole answer. When adding a front to a route, look for checks on `iss` in the handler.
- **claim() inside withSeal takes the seal withSeal gave it,** so a retry after `grant-stale` doesn't
  sign its claim on the old seal.
- **A transcript page holds 4 MiB** from its offset, then links the page that starts there.
- **An agent's grant has its own page,** not a section of its profile, which already makes up to 13
  calls. Repositories the viewer can't read are counted and kept on save: dropping them silently would
  narrow the agent, and the agents it made, without anyone choosing that. The API route drops them.

Found on the way:
- A CSS rule that hid one note hid a second with the same class: the token check step's "Without
  Metadata: read…" warning never showed in /64. Fixed in /65. A ui test that reads HTML can't see this;
  only looking at the page does.
- tests/web/run.ts gives the serve 10 minutes to start. At a load near 200 it doesn't, and the run ends
  with "no ready line": no result, not a failure.
- The outdated hunk's missing syntax colors ("the Files tab highlights code"): cause still not found.

Second round (plat-web, 2026-12-15):
- **Web told nobody whom a review, a line comment or a reply named** (plat-fetch found part of it). The
  port sent the body without `mentions`, and repo never reads names out of a text itself. Every write
  now goes through `namedIn` (apps/web/src/lib/repo/collab.ts), which uses rest's own rule, so web and
  the API tell the same people: a bare name is the owner's agent when there is one, and not also the
  person, which web's comments got wrong. A pending review's drafts are read and told as it's sent. In /68.
- **A stand-in that accepts anything hides a missing field.** The mock answered these writes whatever
  they carried, so no test saw it. It now refuses a write that names builder-1 without its id.
- **Someone signed in with a token is never offered what a token can't do:** no Connect, no Link, no
  Unlink, and each page says why and what to do instead.
- **`iss` again:** POST /reach/roles bounds every caller but repo by the viewer's own chain.
- **astro-check catches what land.ts doesn't:** a type error inside a .astro file (the Access page, once
  two branches met) passed the dry run. Run it after merging, too.
- **A new page needs three things in tests/web:** a ceiling in budget.ts, a request in run.ts (a ceiling
  nobody measured fails), and its worst case counted. The front pages cost 15 at most, not 12 or 13.

Where it stands: /65 is tested and in platform-lead's next deploy tree. /66 (reach), /67 (the grant page)
and /68 (mentions) pass web's page tests on that tree; their checks on the real stack (tests/web,
tests/signin) are queued and haven't run.
