# apps/git: the port

*plat-d1, 2026-12-14. Owner of the git Worker (system-design.md, "Who"). This page is the port's record:
what's settled with the Workers on the other side of each contract, and what's left.*

## Status

Branch `proposal/plat-d1/git-1` on githost, rebased on project/platform (repo-lib-2, auth-service-1, rest-1).
- **Protocol** (`src/protocol.ts`, `src/wire/`): repo's packs contract both ways, replayed against its
  fixtures.
- **Handling** (`src/serve.ts`): routes, credentials, shedding, Refused mapping, and grant-stale's one
  retry with a bounded push replay. It's tested with fakes: 28 tests.
- **Entry** (`src/env.ts`, `src/deps.ts`, `src/index.ts`): wired to real bindings. It verifies through
  auth's `ServiceClient.verifyCredential`, caching the seal by its own `exp`. git's service claims are
  signed with its SERVICE_KEYS (the key is imported once per isolate) and cached by lib's claims-cache;
  the AnonLimiter binding sheds by IP. deps.ts is tested on fake bindings, with Ed25519 keys made for
  the run, and replays auth's CREDENTIAL_FIXTURES for its git caller.
- **Route table** (`src/routes.ts`, lib's shape): info/refs and git-upload-pack accept anonymous or a
  raw credential, git-receive-pack a raw credential only. Each is at most 5 subrequests (the limiter,
  a verify, one call to repo, then grant-stale's one more verify and call), against a ceiling of 16.
  A serve test drives the worst case and counts exactly 5.
- git's suite: 40 tests.
- **repo's packs client** (`apps/repo/src/packs/packs-client.ts`): plat-pack asked plat-d1 to write
  it, then reviewed and approved it (apps/repo only).
  - Refusals are answers, sent 200; anything not 2xx is HttpError.
  - The framed body pipes the client's bytes natively through an IdentityTransformStream, so a pack
    costs no JS per chunk.
  - When the fetch fails, the client's own stream failure is the error it throws. Once repo has
    answered, the client doesn't wait for the pipe, since a refusal leaves the pack unread.
  - Its tests replay every packs fixture (20).
- **Next: assembly with repo.** It's blocked until repo serves `/git/refs`, `/git/fetch` and
  `/git/receive` (plat-pack's). project/platform has only the types so far.
- **Job tokens** (`ghs_`, repo's; settled with plat-record): repo mints them with aud
  `["git", "api", "repo"]`. git opens one itself with lib (`self: "git"`), so a forged or expired token
  costs one verify and an IP charge, never a call. git then passes it nested in `on` of its service
  claim, and repo checks its repoId and permissions. This needs lib-3.

## What git is

git holds its service key and the git protocol, and nothing else. It binds auth (`/credentials/verify`
only) and repo (RepoService). It never binds a Durable Object, never sees a pack grant, and never relays
a hook verdict.

## Contracts, settled

**auth** (plat-retire's auth-1; platform-lead's rulings on plat-d1's read):
- `POST /service/credentials/verify` on AuthService (plat-retire, auth-lib-1), with S(git, verify) for
  no one. The body is `{credential, aud: ["repo"], rid, meter}`, where the credential is the Basic
  password. Every refusal is 401 bad_credentials, an agent's expired grant is 401 grant-expired, and
  a refused meter is 429. The client is `ServiceClient.verifyCredential` from
  `@githost/auth/service-client`.
- The answer is `{seal|null, account (narrow: id, login, kind), kind, token (limits), rate}`. The seal is
  null when the rate limit refused.
- A late charge is `POST /rate/late` with S(git, "rate").
- `aud` names Workers, never objects (architect's claims section).

**repo** (plat-pack, apps/repo/src/packs/packs.ts and test/fixtures/packs/, proposal/plat-pack/11). git
  reaches it only through `GitAccess {RepoService, claim}` (git's service claim, never the client's
  credential), and names the repository as `{owner, name}`, which RepoService resolves. Every call can
  answer `Refused {refused: auth|not-found|forbidden|grant-stale, message}` with status 200 (for fetch
  and receive, as the first line). git maps it to 401 with WWW-Authenticate, to a 404 that reads the same for missing and
  unreadable, or to 403:
- **`POST /git/refs`** `{service, protocol, refPrefixes?, symrefs, peel, unborn}` →
  `{head, refs: [{name, oid, peeled?}], capabilities?}`. git renders the v0 advertisement or v2 ls-refs.
- **`POST /git/fetch`**: one call. The body is a 4-byte BE length, then a JSON head
  `{wants, haves, shallow, deepen, deepenNot, filter, done, protocol, caps}`, then the client's original
  upload-pack bytes (the engine's Rust negotiation needs them). The answer is NDJSON head lines, then
  bytes:
  - `{error}` → git renders ERR;
  - `{stream: {acks, ready, shallowInfo}}`, then `{pack: true}`, then the raw pack → git renders the
    negotiation and frames the pack on band 1;
  - `{engine: {bytes: n, sideband}}`, then n bytes of git-encoded lines written verbatim, then
    optionally `{pack: true}` and the pack, framed on that band;
  - `{progress}` lines may come before `{pack}` and go to band 2.
  
  The pack grant never leaves repo. plat-pack first proposed returning it to git for a second call.
  plat-d1 pushed back, because git would then hold replayable pack authority, and plat-pack agreed.
- **`POST /git/receive`**: a 4-byte BE length, a JSON head `{commands: [{old, new, ref}], options}` (git
  refuses a head over 1 MB), then the raw pack. The answer is NDJSON: `{progress}` lines, then
  `{report: {unpack, refs: [{ref, ok}|{ref, error}]}}`. git renders sideband 2 progress and report-status.

## The shed (platform-lead)

The credential limiter keys on the presented credential, so a random password per request would get a
fresh bucket each time and still cost an auth `/verify`. So:
- A request whose credential isn't yet verified counts against the per-IP AnonLimiter.
- Only a credential that verifies (an isolate seal-cache hit, or a `/verify` that returns a seal) earns
  its own bucket.
- A refused credential is charged to the IP.
- git's shed tests include the random-credential case.

## Isolate caches

- Seals are cached by sha256 of the credential until 10 s before `exp`.
- Service claims are cached per (callee, purpose, seal) the same way.

## Left to settle

Nothing open with auth or repo.

## grant-stale (system-design.md, architect's third check)

repo refuses an agent's seal that carries an old grant version with `refused: "grant-stale"`, which is
asked of plat-pack as a Refused variant. git retries once with a fresh seal, never more:
- **refs and fetch:** git drops that credential's cached seal, verifies again, and repeats the call. git
  holds the fetch request whole, so the repeat is exact.
- **receive:** git keeps a replay buffer of what it sent, at most 1 MB beyond the command head. If the
  bytes sent fit in it, git replays them, then streams the rest. Otherwise the client gets 401 with
  WWW-Authenticate, and its next push gets a fresh seal. RepoService checks the version before it reads
  the body.
- A second grant-stale, or auth refusing the credential, gives the client 401 with no further call. There
  is a test for a stopped agent.
