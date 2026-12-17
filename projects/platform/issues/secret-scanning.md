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

- **Where:** every write that stores objects: git push (receive), and make, merge, suggest and import
  (api::store) (plat-pack). It's one pass, with the token pattern always on.
- **The engine's answer:** per hit, the account id and the token's hash (SHA-256 hex of its text, as
  auth stores it; for a seal, the seal's hash and the credential it names), and nothing else from the
  object. At most MAX_HITS (32) per write, then `more: true`. The engine holds no keys and revokes
  nothing.
- **Before any ref moves, repo revokes:** one call to auth's `/service/credential/leaked` per distinct
  account, at most MAX_REVOKE_NOW (4), each with that account's hashes. That's at most 4
  subrequests, added to the receive's bound.
  - **When `more`, or past 4 accounts:** the write is refused whole, as "this push holds more githost
    credentials than one push can revoke (N found); remove them and push again". A pack of 10,000
    fake tokens is then one refusal, not 10,000 calls.
  - **When the calls themselves fail:** the write is refused (503 with Retry-After). The ref never
    moves past a token it couldn't revoke.
- **Then the write stands.** The token is dead before anyone can read the history. The report's
  messages say a githost credential was found and revoked, in which commit and path, and how to take
  it out of history (rewrite it, force push, then remove the old commits in the log).
- **What stays:** a revoked token's text stays in the repository's packs, readable by whoever can read
  the repository. No repack drops it while it's reachable. That's harmless once it's revoked, and
  removing it is the person's (the log's removal) (plat-pack).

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
  lib's `leaked.ts` has findLeaks, redact, LEAK_TAIL and MAX_TOKEN. auth has `POST /credential/leaked` and
  `/service/credential/leaked` (LeakedOps.revokeLeaked, ≤ 32 hashes). Each transcript append is scanned,
  with a tail kept for a token split across appends. Tokens are redacted before storing. A stranger's are
  ended at once (≤ MAX_REVOKE_NOW = 4 calls, the rest on the Account's queue). The agent's own and its
  chain's whole tokens stay working, but a split one is ended.
- **rev-auth's conditions, kept:** the grant is delivered at most once per append. `where` names the
  session only to the agent's own chain; anyone else hears "in an agent's session transcript on githost".
- **For the push scan, also rev-auth's:** `where` never names a private repository, commit or path to a
  holder who can't read it. Say "in a repository on githost" unless they can.
- The web-session id in seals is two releases, not one: lib's parseCredential refuses any key besides
  `kind` on `signed-in` (hasOnly), so old Workers would refuse a seal that carries it. Release 1 is
  the reader with an old-shape test, release 2 the writer.
- **Next: step 3, the engine** (the pattern in its decode pass, hits in the answer), then step 4, repo.

## Plan

1. lib: the token pattern, findLeaks, redact, LEAK_TAIL (packages/lib/src/leaked.ts), with unit tests
   on splits and look-alikes. Seals' matcher follows once the open question is settled.
2. auth: `/service/credential/leaked`; transcript scan, tail, redaction and revocation; the actor
   message; the Inbox notice.
3. engine: the pattern in its decode pass for every store (Rust), hits in the answer.
4. repo: revoke before any ref moves, the refusal past the bound, and the report's messages.
5. Docs: what githost does when it finds one of its credentials.
