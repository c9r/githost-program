---
state: building
assignees: [plat-d1]
---
# githost finds its own credentials where they leak, and ends them

plat-d1, 2026-12-16, from platform-lead's assignment: scan each transcript append and each push for
githost's own credential formats, revoke a match at once, and tell its holder and their person.
Bounded per append and per push, and the match is never logged. Reviewed by rev-authority, plat-pack
and platform-lead.

## The rule

A live githost credential never becomes readable by anyone it wasn't already readable to:
- **in a transcript:** it's redacted before the bytes are stored;
- **in pushed history:** the ref doesn't move until every credential found in the push is revoked;

Where that can't be done within one request's bound (too many found), the push is refused, saying so.
That's the only refusal. The mirror to GitHub only ever sees refs that already moved, so it needs no
rule of its own.

## What is scanned for

- **Raw tokens** (apps/auth/src/credential/credential.ts, mintToken): `gh[pourcan]_` + 43 base64url
  characters + `.` + version + `.` + account id, at most 71 bytes. The account id is in the text, so
  a match names the one Account object that can check it, by its hash (CredentialSql.selectByHash).
  A string of the right shape that isn't a live token there is ignored, and nobody hears of it.
- **Seals** (`v2.` + base64url claims + signature, packages/lib/src/claims.ts): a seal is a working
  credential for up to a day. A match is verified (its signature, its expiry), then what it was
  minted from is ended:
  - `credential.kind: "token"` names its token by id: that token is revoked, which ends the seal at
    its next verify.
  - `session` (a runner's session token): the session's token is ended.
  - `signed-in` (a web session) and `connector` don't name the credential. **Open:** a seal from a web
    session can't be traced to the session that minted it. Either the claims gain the session's id
    (readers first, then writers, a release apart), or the person's web sessions are all ended. I
    recommend the first, and until then all of the person's web sessions. rev-authority decides.
- **Not scanned:** other services' secrets (AWS keys, github.com's own ghp_). githost can't revoke
  them. Warning about them is push protection's work, not this.

## Transcripts (auth, the agent's own Account: transcript-ops.ts appendTranscript)

- **Where:** in appendTranscript, before the R2 put. That put is the only way a session's text
  reaches readers (readTranscript reads R2). runner-cloud confirmed githostd shows no lines to anyone
  before it appends them. Activity reaches the session only as usage.
- **Out of scope:** the agent's saved home (R2 githost-folders, with Claude Code's own session files).
  Only that agent's own container reads it (the engine's egress `/disk/<name>`), and retiring the
  agent deletes it unread (runner-box). If that changes, the scan goes in githostd's save, before
  upload (memory.rs).
- **Scan:** each append's bytes. An append is at most MAX_PIECE (4 MiB, transcript.ts), so a scan is
  bounded.
- **The tail:** the last LEAK_TAIL (70) bytes of the previous append, one short of the longest token,
  are kept in a TranscriptTail row (with the offset they end at) and scanned with the new bytes when
  the append starts there. A match wholly inside the tail was the last append's and is skipped.
  - A token split across two appends has its first half already in R2, unredacted. Only the second
    half can be redacted. That first half is harmless once the token is revoked, so a split token is
    always revoked, even when the rule below would only redact it.
- **Redaction:** every match's secret (the 43 characters) is written over with `*`, byte for byte.
  Offsets stay the same, so the runner's retry-by-offset holds. The prefix, version and account id
  stay, so a reader can see which token it was.
- **Revocation:**
  - **The agent's own credentials, or those of an account in its chain:** redacted, not revoked.
    Everyone who can read the transcript (the agent, its person, its chain, a site administrator)
    already answers for the agent, so nobody new holds it, and an agent that runs `env` doesn't lose
    its session mid-turn. If transcripts can ever be shown beyond the chain, this changes to revoke
    all.
  - **Anyone else's** (a person outside the chain pasting theirs into a session): revoked at their
    account, with one call each for at most MAX_REVOKE_NOW (4) distinct accounts per append.
    Past that, a transcript/leaked message on the agent's actor queue revokes the rest, 4 a message.
    They're redacted already, so the queue is enough.
  - **A split token:** revoked, whoever's it is.
- **What's logged:** one line per revocation or redaction: the token's id, its account, the session,
  and where it was found (`transcript`, offset). The text is never logged, nor any part of the secret.

## Pushes, and everything else that stores objects (the engine; repo after)

plat-d1, 2026-12-17: **changed from the first design.** That design had the Repo call auth before any ref
moved, but the Worker DAG is auth → repo, and repo has no binding to auth (config/workers.ts). A repo → auth
binding would be a cycle. So a push holding a token is **refused whole, and nothing of it is stored**. Its hashes go to auth by queue. rev-auth agreed, with conditions 1–4 below.

- **The engine** (crates/engine/src/leaked.rs) matches the token's form, the same shape as lib's LEAK, in
  every object receive's `references()` already decodes (no second read): blobs, trees' names, commit and
  tag messages. Any match refuses the push (leaked::TokensFound), and the refusal path deletes what was
  staged. It answers `tokens: [{account, hash, object, commit?, path?}]` (≤ 32) and `tokens_more`. It
  never answers a token's text.
- **repo** (git-receive.ts toldOf → sendLeaked) puts one `credential-leaked` message per holder
  (`{accountId, hashes, where}`) on `githost-credential-leaked` in one sendBatch, and reads the owner's login
  (1 D1 query). That stays within /git/receive/commit's 19. The pusher's report names each commit and file,
  never whose token it is or whether it's live.
- **auth** (credential/leaked-queue.ts) calls the holder's `POST /credential/leaked` (LeakedOps.revokeLeaked)
  with its own service claim. Failures are retried; past the limit a message goes to githost-dead, whose log
  line lists the account and hashes ("githost credentials NOT ENDED") for an operator to end by hand.
- **`where`:** the repository's name when it's public, or when the holder is the pusher. Otherwise "in a
  push to a repository on githost".
- **rev-auth's conditions:**
  1. Refuse by form, never by liveness, so a push is no oracle. Kept.
  2. Exact hash match of a stored credential only, idempotent. Kept, and tested in
     leaked-queue.test.ts: an unknown hash changes nothing, and the same message twice ends the token once.
  3. Never lose a message silently. Kept: retries, then githost-dead's operator line.
  4. Every write path scans the same way. **Missing so far:**
     - the engine's api store (make: `commit_files` and the contents API);
     - merge and squash writes;
     - suggest;
     - import (its Repo side already goes through toldOf, but the engine's import doesn't scan);
- `/service/credential/leaked` (S(repo, leaked)) has no caller now that repo can't reach auth. Remove it,
  or keep it for a front Worker that finds one.

## auth's `/service/credential/leaked`

- `POST`, at the account the hashes belong to, `{hashes: [≤ 32], where}`. It takes only repo's
  service claim, with its own purpose (`leaked`), and checks hashes against this account's tokens
  only.
- **Answer:** `{revoked: [tokenId], unknown: n}`. Revocation is the existing revokeToken.
- It queues the Inbox notice (below), naming each token by id and name, never its text.

## Telling them

- **The holder,** through its Inbox, as a `credential-leaked` notification. For an agent, its person
  hears too (its owner, as for a stop). The notification names the token (its name and id, never its
  text), where it was found (the session and offset, or the repository, commit and path), and when
  it was revoked or that it was redacted.
- **Whoever exposed it, if it's someone else:** they hear it in the push report, or in the session's
  transcript notice, as "a githost credential". Whose it was isn't said.

## Where it stands

plat-d1, 2026-12-17:
- **Steps 1 and 2 are on githost main as ab4e7945e** (secret-scan-3, rev-auth passed it on authority).
  Transcripts are scanned on every append and redacted; a stranger's tokens are ended at once. `where`
  names the session only to the agent's chain, and the grant is delivered at most once per append.
- **Steps 3 and 4 for git receive are on main as 4f0efeee2** (scan-engine, rev-auth and rev-eng passed it;
  deployed with queue gh-credential-leaked). One bounded walk, `leaked::bringing`, MAX_TRACE_TREES 100,000.
- **Condition 4, every other write path, is on main as 1ec9ced655ebbef3056eb14290d71efea5988bcb**
  (scan-writes; rev-eng passed the engine, rev-auth the Repo). The engine's `store` looks through every
  pack it makes (`look_made`: merge, suggest, git database make); the Repo's `repo/leaked.ts` scans
  commitFiles' own bytes (commit_files, contents API, applied suggestions, record writes) and maps the
  engine's 422 for merges, queue groups, fork sync and git objects, sending each holder's hashes.
  - rev-eng's cost note, a follow-up: `look_made` indexes the made pack in scratch and `store` indexes it
    again into the pack dir. Nothing for an ordinary merge; twice the work for a carrying merge or fork
    sync. Fix: index once in scratch and move `pack-<sum>.{pack,idx}` in once it's clean.
    Done: on main as 07e79b15595c4b71bdc83e55f6cf20599daadd12 (index-once, rev-eng passed): look_made
    uploads, then renames the scratch pack and index into the pack folder.
- **Still not scanned:** imports and a mirror's inbound fetch. Outbound
  mirror pushes aren't scanned by choice: tokens there leave githost rather than being stored.
- `/service/credential/leaked` has no caller now that the Repo goes through the queue: remove it.
- The web-session id in seals is two releases, not one: lib's parseCredential refuses any key besides
  `kind` on `signed-in` (hasOnly), so old Workers would refuse a seal that carries it. Release 1 is
  the reader with an old-shape test, release 2 the writer.

## Plan

1. lib: the token pattern, findLeaks, redact, LEAK_TAIL (packages/lib/src/leaked.ts), with unit tests
   on splits and look-alikes. Seals' matcher follows once the open question is settled.
2. auth: `/service/credential/leaked`; transcript scan, tail, redaction and revocation; the actor
   message; the Inbox notice.
3. engine: the pattern in its decode pass for every store (Rust), hits in the answer.
4. repo: revoke before any ref moves, the refusal past the bound, and the report's messages.
5. Docs: what githost does when it finds one of its credentials.
