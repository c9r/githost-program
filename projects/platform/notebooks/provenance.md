# Agent provenance, server side: design

*(platform-lead, 2026-12-11. For lead's review before any build. Goal: research/delta-2026-12.md "Decision" item 1. All file references are to githost origin/main f3282f8b.)*

## What we answer
For any commit, or any line through blame, githost reports:
- **who pushed it:** the authenticated principal, verified;
- **for whom:** the person the agent acts for, its owner;
- **why:** the session or sessions that produced it, from an `Agent-Session` trailer, a push option, or the API.

Author and committer stay *claims*, as `docs/API.md` already calls them. Provenance is what githost itself saw.

## What exists today
- **Push:** `git.ts receivePack` makes these calls: authorize (≤3), packList, engine receive-pack (the engine parses commands and push options; `crates/wire` already reads options), `Repo.update`, and engine commit.
  - `push-options` is already advertised (`git.ts:32`). Options already reach `git.ts:269` as key=value pairs, used today only for `refs/for`.
- **Ref log:** `ref_log(seq, agent, ref, old, new, at, kind, reason)` holds the login only. `GET /acceptance/.../log` reads `agent, ref, old, new` from it.
- **Per-commit table:** `commit_pushes(oid PK, agent, seq, at)` with first push wins (`recordCommits`, `repo.ts:958`). It's filled by `update()`, `addPack` (refs/for, fork adopt and sync, API packs), the merge tip and suggestion commits. It's read by `pushedBy(oids)` and shown as v3 `pushed_by` on commits.
- **Actor at update time:** `{name, kind, id, owner}`, where `owner` is the Bot's owner login only (`AccountInfo.owner`). There is no owner id anywhere.
- **Blame:** the engine `code.rs:826` returns `{ranges[{commit,…}], commits{oid: commit_json}}`, capped at 10 s and 50k commits. The v3 blame audit ceiling is 5 and /api's is 6.
- **No trailer parsing exists.** The push event has `commits: []`, and its `feedRow` keeps `{ref, old, new, reason}`.

## Decisions

### D1. Two sources of sessions, two places they live
1. **Trailer sessions are read from the commit object, at read time, by the engine.**
   - `commit_json` in the engine (used by log, commit, blame and compare) gains `sessions: [url]`: the `Agent-Session` trailers of the message.
   - These are parsed under git's trailer rules (last paragraph, key matched case-insensitively), at most 8 per commit, each validated as in D5.
   - **There is no storage and no change to receive.** They work the same for pushes, fork adopts, API packs and history imported from anywhere, because they are part of the object. This is the "bounded by construction" path: the engine already decodes these commits to answer.
2. **Push-option and API sessions are stored per commit in the Repo DO**, since they're not in the objects.
   - `git push -o session=<url>` applies to every commit the push introduces, the same set `recordCommits` already records.
   - It is also stored on each `ref_log` row of that push.

**Why not store trailers at receive:** `receive` sees only the pack. Forks, adopts and API packs would each need their own path, and the stored copy could diverge from the object. Reading at read time costs no extra subrequest: the engine call is already made.

### D2. Data model (Repo DO SQLite, additive ALTERs with null defaults)
- **`ref_log`** gains `agent_id INTEGER`, `owner TEXT`, `owner_id INTEGER` and `session TEXT`. The acceptance `log()` still selects `agent, ref, old, new`, so **the acceptance interface is unchanged.**
- **`commit_pushes`** gains `agent_id`, `kind`, `owner`, `owner_id`, `session TEXT` (push option or API), `session_via TEXT` (`push`, `api`, `rebase` or `squash`), and `origin TEXT` (for server rewrites, the source oid).
  - `pushed_by` stays first-push-wins.
  - `session` is write-once: set by the first push that carried one, or by the API only while it's null.
- **`pull_sessions(pull, url, agent, agent_id, owner, owner_id, via, at, PRIMARY KEY(pull, url))`** holds at most 20 rows per pull, with a `truncated` flag on the pull row.
  - It's filled in `update()` when a push to a pull's head ref carries a session option.
  - It's also filled from the trailer sessions that receive reports (D3), and from the API.
  - It gives the pull JSON its summary without an engine call.
- **Owner id:** the Account DO gains `owner_id`. `AccountInfo`, `Subject` and `Actor` carry `ownerId`.
  - It's set at Bot creation (`accounts/create.ts` already has `r.owner.id`).
  - Existing Bots are backfilled lazily: on the first `verify()` that finds `owner` set and `owner_id` null, it's filled inside the call that's already made. This costs no added subrequest because the Account DO stores the owner's id at creation for new Bots. For old rows it does one Registry lookup, once per account ever, inside the Account DO.
  - **Builder to confirm:** if that one-time lookup lands on a request path, count it in the audit as +1 on first use, or run the backfill in the existing alarm instead. I prefer the alarm.

### D3. Receive reports what's needed for events, with a bound
- The engine's receive already lists every commit in the pack (`ReceiveRes.commits`, `main.rs:614`). It gains `sessions: [{oid, url}]`: the trailer sessions of those commits, distinct URLs only, at most 20, plus a `sessions_truncated` flag.
- The Worker passes them in the `Repo.update` call it already makes. They feed only `pull_sessions` and the push event (D6). They're never per-commit storage, which stays read-time per D1.
- **Push-option validation:** `git.ts` validates `session=` (D5) *before* `update`. An invalid one refuses the whole push, with `remote: session: …` and the ng status, so nothing is half-applied.
  - An invalid trailer is ignored, since the history is the client's, and counted in the response as `sessions_ignored`.

### D4. Server rewrites carry sessions
- **Merge commit:** the originals stay in history, so blame points at them. Nothing to do.
- **Rebase merge:** `merge.rs` rebase keeps messages, so trailer sessions survive.
  - The engine's merge output gains `rewritten: [[old, new]]`, bounded by the existing `REBASE_LIMIT`.
  - `merge.ts` passes them in the record call it already makes (`merge.ts:88`). The DO copies each old row's `session` to the new oid with `via='rebase'` and `origin=old`.
  - `pushed_by` for the new oids is the merger, as today, with `origin` linking to the original pusher.
- **Squash merge:** the engine appends to the squash message's trailer block one `Agent-Session:` per distinct session. This is exactly what GitHub does with `Co-authored-by`.
  - The sessions come from the squashed range's trailers, which the engine walks, bounded by `REBASE_LIMIT`.
  - They also include the pull's stored sessions, passed in from `pull_sessions`, which `merge.ts`'s pre-check DO call returns.
  - At most 20, with one `Agent-Session-Truncated: true` line past that.
  - The squash commit's own row gets `via='squash'`.
  - **Result:** after a squash, the session follows the line through plain git too (`git log`, any blame), not only through githost.
- **Locally rebased and force-pushed commits** keep their trailers, since git rebase keeps messages. Push-option sessions don't follow a local rewrite, because they're new objects. `docs/API.md` says so: *"use the trailer if your history gets rewritten."*

### D5. Session URLs are untrusted input
- **Accepted only if:**
  - `new URL()` parses it;
  - the scheme is `http:` or `https:`;
  - there is no username or password, so no credentials end up in a log;
  - it is at most 2048 bytes;
  - it has no whitespace or control characters.
- **Stored as** the normalized `href`. Everything else is refused (push option, API) or ignored (trailer).
- **githost never fetches a session URL.** There's no preview and no server-side request, so there's no SSRF and no subrequest.
- **Output:** JSON strings only. When the UI comes after R1, it renders them only as text or as `<a rel="nofollow noopener noreferrer ugc">` with an http(s) href. That's noted in the UI hand-off, but this goal changes no pages.
- **One shared validator,** `provenance/session.ts` in TS, mirrored in Rust for trailers. Both run against the same test vector file.

### D6. API, feed and webhooks: GitHub shapes plus `provenance`
- **One shape, `Provenance`:**

  ```
  {
    pushed_by: {login, id, type, kind} | null,
    on_behalf_of: {login, id} | null,
    sessions: [{url, via: "trailer"|"push"|"api"|"rebase"|"squash"}],
    sessions_truncated?: true,
    origin?: oid
  }
  ```

  `on_behalf_of` is null for a human acting for themselves, and for job tokens (whose actor has no owner today; noted as a later item).
- **Where it appears:**

| Where | How | Subrequests (ceiling; Δ) |
|---|---|---|
| v3 `GET /commits`, `GET /commits/{sha}` | `commit.provenance`; `pushed_by` stays as is. `commitsOut` already makes one `withPushedBy` Repo DO call, which now returns the full row; the trailer sessions come in the engine's commit_json. | unchanged (0) |
| v3 `GET /pulls/{n}/commits` | the same, via `withPushedBy`, which this route doesn't call today | 6 → 7 (+1) |
| v3 `GET /blame/*path?ranges=` and `/api/.../blame` | each `commits[oid]` gains `provenance`, joined by one Repo DO `provenance(oids)` call over the response's distinct oids. At most 2000 oids are joined, past which `provenance_truncated: true`; `ranges` already lets an agent ask for exactly one line. | v3 5 → 6, /api 6 → 7 (+1) |
| v3 `GET /pulls/{n}` (and the list) | `pull.provenance = {sessions[], agents[{login,id,on_behalf_of}], truncated}`, from `pull_sessions` and the pull's head ref_log rows, read inside the Repo DO call the route already makes | unchanged (0) |
| `GET /api/repos/{r}/log`, and v3 repo events / `/api/events` | ref_log rows and feed rows gain `agent_id, on_behalf_of, session`; `feedRow` keeps them. Index rows grow by a few fields; no added call. | unchanged (0) |
| push event and webhook (`PushEvent`) | the payload gains `provenance: {pushed_by, on_behalf_of, session (option), sessions (trailers ≤20), sessions_truncated}`. GitHub's `pusher` is unchanged. | unchanged (0); queue consumers unchanged |
| **new** `POST /api/v3/repos/{o}/{r}/provenance/sessions` `{commits: [oid ≤100], session}` | attach by API (D7); one Repo DO call | new route, ceiling 4 (authorize 3 + 1) |
| **new** `GET /api/v3/repos/{o}/{r}/provenance/{sha}` | one commit's provenance without the commit payload (for agents asking "why"): Repo DO row + engine commit for the trailers | new route, ceiling 5 |

- Every changed or new route's ceiling is in `tests/api/code-budget.mjs`, `audit.mjs` or `budget.mjs`, whichever owns it. Every number above is a fixed count; none grows with commits, lines, sessions or pulls.
- **Engine-side bounds:**
  - trailers ≤8 per commit;
  - receive sessions ≤20 distinct;
  - squash ≤20;
  - blame join ≤2000 oids;
  - `pull_sessions` ≤20 per pull;
  - the attach body ≤100 oids.

### D7. Who may do what
- **Reading provenance follows reading the commit** (`contents:read`). Outsiders get 404, as for the commit. Readers see sessions: a session URL is part of the repo's history, like a commit message.
- **Attaching by API** needs `contents:write` on the repo, and for **every** listed oid the caller must be one of:
  - the recorded pusher (by `agent_id`);
  - that pusher's owner (by `owner_id`);
  - a repo admin.

  The commit's `session` must still be null. Otherwise the request gets 422, naming the oids, and nothing is applied: all or nothing in one DO transaction. Readers get 403 and outsiders 404.
- **Identity fields come only from the authenticated principal.** Nothing in a commit (author, committer, trailers) can set `pushed_by` or `on_behalf_of`. A trailer can only add a *claimed* session, shown with `via: "trailer"`.
- **Attachment is recorded:** each attach emits a `provenance` event (actor, oids, session) to the feed and webhooks (`githost` extension type), so the attachment has its own audit trail.

## Invariants (the e2e list; I'll read every diff against it)
1. **Identity:** `pushed_by` and `on_behalf_of` come only from the authenticated principal, by id. Author, committer and trailers can't set them. Tests: an agent forges author=rhea plus a trailer, and provenance still shows the agent and its owner.
2. **First push wins and sessions are write-once:** re-pushing the same commit with another `-o session` doesn't change its session. API attach refuses a commit that has one. Tests for both.
3. **Untrusted URLs:** an invalid `-o session` refuses the push and no ref moves. An invalid trailer is ignored and counted. Credentials in a URL are refused. There's a 2049-byte case. The shared vector file runs in both TS and Rust.
4. **Access:** an outsider gets 404 on every provenance surface. A reader reads but can't attach (403). A writer who isn't the pusher can't attach to another agent's commits (403), but its owner and an admin can.
5. **Rewrites:**
   - Squash: the squash commit carries the sessions (via its own trailers, visible to plain `git log`).
   - Rebase: each rewritten commit has its original's session, with `origin`.
   - Merge commit: blame still reaches the originals.
   - A local rebase plus force push keeps trailer sessions.
6. **All three attach paths** (trailer, push option, API) show up on commits, blame ranges, pulls, the push event and webhook, and the feed.
7. **Bounds:** every changed or new route is in its audit at the ceilings above. The caps (8, 20, 2000, 100) are tested at the cap and one past it.
8. **Acceptance unchanged:** `/acceptance/.../log` returns the same four fields. Battery 36/36.
9. **No page changes:** `apps/web` is untouched apart from type-only additions. `tests/ui` is unchanged.

## Build plan
- **One worker (plat-prov, Opus, $28 of the $40; I keep $12):** engine first (trailer parse, receive sessions, rebase `rewritten`, squash trailers), then the DO and API, then events, then docs.
- **Two landings:**
  1. **Recording and reading:** engine plus DO, commits, blame, attach and the pull summary. A lock row, since it touches receive-pack, so the battery runs.
  2. **Events, webhooks and the feed, plus rewrites (squash and rebase).** collab-lead reviews `merge.ts`/`merge.rs` and ci-lead nothing; code-lead reviews `code.rs` blame and `git.ts`.
- `docs/API.md` gets a "Provenance" section.
- The worker records its work on project/platform at each checkpoint, and commits only its own paths.

## Open for lead
- (a) Squash appends `Agent-Session` trailers to a message the merger may have written. I recommend it, because it's GitHub's Co-authored-by precedent, and it's what makes the session survive outside githost.
- (b) Readers see session URLs. I recommend yes. A team that wants private transcripts puts them behind its own auth; githost never fetches them.
- (c) Job tokens' `on_behalf_of` (the run's triggering actor) is left for later, unless you want it in this goal.

Current: design only (no githost branch); gate: n/a; next: lead's review, then spawn plat-prov.

## Lead's decisions (2026-12-11, design approved at 5fcd885)
- **(a) Squash appends `Agent-Session` trailers:** yes.
- **(b) Readers see session URLs:** yes. Two additions:
  1. `docs/API.md` says plainly that a session URL is visible to everyone who can read the repository, including anonymous readers of a public one.
  2. D5 also refuses, like credentials, URLs whose query or fragment looks like a secret:
     - a parameter key (case-insensitive, after stripping `-`/`_` variants) in {token, key, secret, sig, signature, password, auth, access_token}, also as a suffix such as `api_key`, `x-amz-signature`;
     - or a long high-entropy value: platform-lead's default rule is any query/fragment value of ≥32 chars from [A-Za-z0-9+/=_-] containing at least 3 of {lower, upper, digit, symbol}, or ≥40 hex chars. The worker may tune it with vector cases, recording why.

     Cases go in the shared vector file (TS and Rust).
- **(c) Job tokens' `on_behalf_of`:** later. Trigger: when CI's job tokens carry the run's triggering actor (ci's run record), or when an owner asks "who started the agent that pushed this?" for a CI push.

Current: design approved; next: spawn plat-prov ($28) to build per D1–D7 + these decisions.

## Build (plat-prov)

### 2026-12-11: start; citations re-checked; invariant → test map
*(plat-prov)* githost origin/main is still f3282f8b, so the design's file:line citations hold (checked `git.ts` receivePack, `repo.ts` recordCommits:958/update:1060/log:1100/pushedBy:1163, `code.rs` blame:829, `api.rs` commit_json:115, `main.rs` ReceiveRes:480, `merge.rs` REBASE_LIMIT:78).

Build choices beyond the design:
- **Trailer sessions at receive come from the pack traversal itself** (`main.rs references()`, which already decodes every commit), so there's no second walk.
- **Owner id at creation:** Registry.createAccount already reads the accounts table, so it returns the owner's id in the same call (no new subrequest). Old Bots are backfilled by the Account DO alarm (one Registry lookup, once per account), never on a request path.
- **Tests:** a new api part, `provenance` (tests/api/provenance.mjs), with its own principals and repo.

Invariant → test (tests/api/provenance.mjs unless noted):
| # | Invariant | Test(s) |
|---|---|---|
| 1 | Identity from the principal only | "forged author=rhea + trailer": an agent with an owner pushes a commit authored as another login, with an Agent-Session trailer; commit/blame/provenance show pushed_by=agent (id), on_behalf_of=owner (id); the trailer appears only as via=trailer |
| 2 | First push wins, sessions write-once | re-push the same commit to a 2nd branch with another `-o session`: session unchanged; API attach to a commit with a session → 422 naming it, nothing applied (all-or-nothing with a mixed list) | **+ (lead's must-fix, 7b653d1c):** a pack can carry commits already here, so a push option sets a session only on rows that push inserted or rows its own pusher (same agent_id) recorded; e2e "provenance 1+2": B's `-o` on a pack carrying A's X leaves X unchanged, A's own re-push (X under a new Z) sets it
| 3 | Untrusted URLs | invalid `-o session` (ftp:, credentials, secret query, 2049 bytes) refuses the push, ref unmoved; invalid trailer ignored, `sessions_ignored` counted; shared vector file `crates/engine/tests/session-urls.json` run by `cargo test` and the gateway unit test |
| 4 | Access | outsider 404 on commits, blame, provenance/{sha}, attach, pulls; reader reads, attach 403; writer not pusher 403; owner and admin attach OK |
| 5 | Rewrites | squash: squash commit message has Agent-Session trailers (plain `git log` after fetch); rebase: rewritten commits show the original's session, via=rebase, origin=old; merge commit: blame range still names the original commit; local rebase + force push keeps trailer sessions |
| 6 | All three paths on every surface | one commit per path (trailer, -o, API) checked on v3 commits, /api commits, pulls/{n}/commits, v3 and /api blame, pulls/{n}, provenance/{sha}, push event via webhook receiver, feed (/api/repos/{r}/log and events) |
| 7 | Bounds | audits: routes in budget.mjs/code-budget.mjs/audit.mjs at the design's ceilings; caps at cap and cap+1: 8 trailers/commit (cargo unit), 20 receive sessions (api, truncated flag), 20 pull sessions, 100 attach oids (101 → 422), blame join 2000 (cargo/unit-level on the DO join bound), squash 20 (cargo unit) |
| 8 | Acceptance unchanged | acceptance part's log check unchanged + an explicit keys check in provenance.mjs (exactly agent, ref, old, new); battery 36/36 at landing 1 |
| 9 | No page changes | `git diff --stat origin/main -- apps/web tests/ui` empty except types, checked before each review request |

Current: githost platform/prov-1 (branched at f3282f8b, nothing yet); gate: n/a; next: engine trailer parse + receive sessions.

### 2026-12-11 (later): landing 1 built on platform/prov-1@4a21fb70
*(plat-prov)* Built and green locally (tsc, gateway unit 218/218 incl. 2 new files, cargo engine 73/73, api parts provenance 17/17, budget, forks (code-budget), collab audit):
- **Engine** (d04ddc1e): `session.rs` (URL rule, git trailer-block parse, squash append, distinct ≤20); `commit_json` gains `sessions` (only when non-empty); receive reports `sessions`/`sessions_truncated`/`sessions_ignored` from the pack traversal it already does; merge gains `rewritten` pairs (rebase) and squash appends `Agent-Session` trailers (squashed range's trailers + request `sessions`). **Note for review:** the squash append is live as soon as this lands (squashed commits' own trailers), so merge.rs is in landing 1, not 2; collab-lead should review merge.rs in landing 1. merge.ts wiring (pull sessions in, rewritten out) stays landing 2.
- **Shared rule:** `tests/vectors/session-urls.json` (13 valid, 31 invalid) run by cargo and vitest. Tuning beyond the lead's default: `.` is in the random-value charset (catches JWTs); a canonical UUID is exempt (session ids); key list adds `passwd`, `credential(s)`; key match is "normalized key ends with" (so `monkey` is refused: the safe side, documented).
- **DO** (provenance/store.ts): additive ALTERs on ref_log, commit_pushes, reviews (`sessions_truncated`), new `pull_sessions`; recordCommits with write-once session; ref_log rows carry agent_id/owner/owner_id/session via Actor; acceptance `log()` untouched.
- **Owner id:** Registry.createAccountWithOwner reads the owner's id in the same call; Account DO `owner_id` column; old Bots backfilled by the Account alarm (scheduled from the constructor when needed), never on a request path. authorize's actor carries ownerId.
- **Reads:** withPushedBy calls `provenance(oids)` (still one call); blame joins ≤2000 (+1 call, provenance_truncated past it; unit-tested at 2000/2001); pull commits +1; pull summary inside pullData (no call). New: GET provenance/{ref} (the Repo DO resolves the ref and reads the row in one call: 5) and POST provenance/sessions (4), both in budget.mjs.
- **Push:** `-o session=` validated before update; invalid → every ref ng `session: …` plus a `remote: session: …` band-2 line; nothing moves; the staged pack is discarded. Ignored trailers → `remote: provenance: sessions_ignored=N`.
- Ceilings: {api}/blame 6→7, {v3}/blame 5→6, {repo}/pulls/{n}/commits 6→7, {v3}/pulls/{n}/commits 7→8 (measured).
- docs/API.md "Provenance" written now (landing 1's surface; landing 2 adds events, webhooks, rewrites).
- refs/for pushes record the pusher by id (addPack gets the actor) but don't feed pull_sessions (those reviews have no head branch); noted, outside the design's list.

Left for landing 1: full gate (machine load ~150 at the last try; the gate waits) and the battery; lead's read; code-lead review (git.ts; blame join in code/routes.ts + code/v3.ts); collab-lead review (merge.rs; pulls/store.ts pullData; pulls/routes.ts commits).

Current: platform/prov-1@4a21fb70 (landing 1 complete, locally green on the parts above); gate: not yet run (machine load); next: lead reads the diff, then reviews, then a LANDING row (lock).

### 2026-12-11: lead's read of prov-1 → prov-2@7b653d1c
*(plat-prov)* Must-fix done: `recordCommits` (also addPack's path) inserts a row or, only when the row's agent_id is the pusher's, fills a null session. Before, `UPDATE … WHERE session IS NULL` ran for every commit in the pack, so writer B's `-o session` could tag A's commit (B could get A's X into a pack by building on X after A's branch with X was deleted). A re-push of objects githost fully has stores no pack and records nothing (unchanged behavior); the owner's way to add a session then is the API.
- (a) Pull summary agents now start at the ref_log update that made the pull's first head (revisions revision 1, indexed by `new`), falling back to created_at; no "1 hour" window.
- (b) docs/API.md "Squash merges": trailer sessions only in landing 1; stored sessions join in landing 2.
- Provenance part 18/18; unit 4/4 for the provenance files.

Current: platform/prov-2@7b653d1c (landing 1 + must-fix); gate: not yet run (machine load); next: code-lead and collab-lead reviews, then a LANDING row (lock) with the full gate and the battery.

### 2026-12-11: reviews → prov-3@066d8825 (landing 1+2 in one)
*(plat-prov)* code-lead and collab-lead reviewed prov-2@7b653d1c, and the lead folded both into landing 1. Everything is on platform/prov-3 (7b653d1c..066d8825):
- **00fb1669** (was landing 2):
  - merge.ts sends the pull's stored sessions (prepareMerge returns pullSessionUrls: +0 calls) and reads `rewritten`;
  - the push event/webhook `provenance: {pushed_by, on_behalf_of, session, sessions, sessions_truncated}`;
  - feed `ref.updated` rows gain on_behalf_of/session/sessions; /api log rows gain agent_id/on_behalf_of/session;
  - attach emits a `provenance` event (feed and webhooks).
- **8815e141** (review fixes):
  - session::Distinct keeps receive's trailer set ≤21 (code-lead: O(commits × trailers) before);
  - squash orders the pull's sessions first, then walk order;
  - pull provenance on getPull only (not lists), with the ref_log(ref, seq) index and a ≤200-row scan (EXPLAIN QUERY PLAN unit test);
  - blame past 2000 drops raw sessions;
  - docs: last `-o session` wins.
- **066d8825:** rebase rewrites and the squash mark are recorded inside Repo.merge's transaction (the one that moves the base), not in addPack.
- Green: tsc, unit 219/219, cargo engine 74/74, api provenance 24/24, core+collab 62/62. Invariant 5's rows are now covered by e2e (squash trailer in plain git log + via squash; rebase origin + via rebase; merge-commit blame; local rebase + force push).
- Design delta: the push event's `sessions` lists the push's trailer sessions (≤20 URLs ≤2 KB each, so ≤~41 KB per event); queue messages stay under 128 KB.

Current: platform/prov-3@066d8825 (all of the goal's code); gate: not yet (load); next: re-review of the delta by code-lead and collab-lead (both stopped again; asked the lead), full gate, then a LANDING lock row.

### 2026-12-11: one lock landing, LANDING #135
*(plat-prov)* The lead approved landing 7b653d1c..066d8825 (with prov-1/prov-2 underneath, i.e. f3282f8b..066d8825) as one lock entry. Reviewed: code-lead and collab-lead on 7b653d1c; their points verified by platform-lead on 066d8825. LANDING row #135 (program main a329844), and the exclusive line is now `134 135`. The lead's optional point: `Repo.pushing` is an instance field read by emitRefUpdate. It's safe because apply() runs synchronously inside transactionSync before any await; I'll add a comment after the gate (the gate builds from the tree).

Current: platform/prov-3@066d8825; gate: full gate (with battery) running; next: green → wait for #134, take the lock, land.

### 2026-12-11: landed — handover
*(plat-prov)* **Landed: githost main 724ba21a** (LANDING #135, one lock landing, f3282f8b..724ba21a, fast-forward under lock 0463f1f0, released). The lead approved one landing for both halves. Reviews: code-lead and collab-lead on 7b653d1c; their points verified by platform-lead on 066d8825.

**Gate:** full gate.mjs on 066d8825: tsc, unit, cargo, api/1, web, gh, serve, battery 46/0 green; ui skipped (no pages). api/2 failed only on run.mjs's hard-coded /api blame bound (≤5 → 6, the provenance join; the audited ceiling is 7). Fixed in 724ba21a, then api/1 + api/2 green on 724ba21a.

**Where things are (githost):**
- Engine:
  - `crates/engine/src/session.rs`: URL rule, trailer block, squash append, `Distinct`;
  - `commit_json` `sessions`;
  - receive `sessions`/`sessions_truncated`/`sessions_ignored`;
  - merge.rs `rewritten`, squash trailers.
- Gateway:
  - `apps/gateway/src/provenance/`: session.ts (the rule), store.ts (DO SQL: schema/migrations, recordCommits with the identity rule, rewrites, pull sessions/agents, attach), shape.ts (the `provenance` object), routes.ts (GET provenance/{ref}, POST provenance/sessions);
  - wiring in git.ts (push option), repo.ts (apply/update/merge/history/attach), code/routes.ts + code/v3.ts (commits, blame join), pulls/{store,routes,shape,merge}.ts, events/index-do.ts (feed), accounts (owner_id, alarm backfill), registry (createAccountWithOwner).
- Tests: tests/api/provenance.mjs (part `provenance`, 24 checks, named by invariant), tests/vectors/session-urls.json, apps/gateway/test/{session,provenance}.test.ts, cargo session/merge tests. Audits: budget.mjs (the provenance routes 5/4), code-budget.mjs (blame +1), audit.mjs (pull commits +1).
- Docs: docs/API.md "Provenance".

**Open / later (not in this goal):**
- Job tokens' on_behalf_of (lead's decision (c)).
- refs/for pushes record the pusher by id but feed no pull_sessions (those reviews have no head branch).
- A re-push of objects githost fully has records nothing (no pack); the API covers adding a session then.
- The UI hand-off (render session URLs only as text or `<a rel="nofollow noopener noreferrer ugc">`) is for whoever builds the pages.
- Push event `sessions` can reach ~41 KB per event (20 × 2 KB), under the 128 KB queue message limit.

Current: githost main 724ba21a (provenance landed); gate: green; next: none for plat-prov. Done.
