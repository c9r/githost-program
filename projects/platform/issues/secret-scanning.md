---
state: design
assignees: [plat-d1]
---
# githost finds its own credentials where they leak, and ends them

plat-d1, 2026-12-16, from platform-lead's assignment: scan each transcript append and each push for
githost's own credential formats, revoke a match at once, and tell its holder and their person.
Bounded per append and per push, and the match is never logged.

## What is scanned for

githost's raw tokens have one shape (apps/auth/src/credential/credential.ts, mintToken):
`gh[psurcan]_` + 43 base64url characters + `.` + version + `.` + account id. The account id is in
the text, so a match names the one Account object that can revoke it, with no lookup and no list of
every token. A match is checked by its hash at that account (CredentialSql.selectByHash): a string
of the right shape that isn't a live token there is ignored, and nobody hears of it.

Not scanned:
- **Seals (`v2.`):** they're signed claims, minted from a token and living at most a day. Ending the
  token ends the seal's use at its next verify.
- **Other services' secrets (AWS keys, GitHub's own ghp_ from github.com):** githost can't revoke
  them. Warning about them is a different feature (push protection), and it isn't asked for here.

## Transcripts (auth, the agent's own Account; transcript-ops.ts appendTranscript)

- **Scan:** each append's bytes before they're put to R2. An append is at most MAX_PIECE (4 MiB,
  transcript.ts), so one scan is a few milliseconds of CPU at most.
- **The tail:** a token split across two appends is caught by keeping the last 63 bytes of the
  previous append (one shorter than the shortest token) on the transcript's row, and scanning them
  with the new bytes.
- **Redaction:** a live match's 43-character secret is replaced, byte for byte, with `*` before the
  put. Offsets stay the same, so the runner's retry-by-offset still holds. The prefix, version and
  account id stay, so a reader can see which token it was.
- **Revocation:**
  - The agent's own tokens are revoked in the same object, with no subrequest.
  - Another account's tokens (a person pasting their own into a session) are revoked at that
    account: one call each, for at most MAX_REVOKE_NOW (4) distinct accounts per append.
  - Past that, a transcript/leaked message on the agent's actor queue revokes the rest, 4 a message.
- **What's logged:** a line per revocation: the token's id, its account, the session, and where it
  was found (`transcript`, offset). The text is never logged, nor any part of the secret.

## Pushes (the engine, during receive; repo after)

- **Scan:** the engine already decodes a pushed pack's new blobs during receive. The credential pattern is checked in the same pass, in the
  Container. The engine doesn't revoke and holds no keys; it returns the
  matches' account ids and token hashes (SHA-256 of the text, as auth stores them) in its receive
  answer, at most MAX_LEAKS (32) of them. Past that, it says "more".
- **Revoke:** repo, finishing the receive, asks auth to revoke by hash: one call to
  `/service/credential/leaked` per distinct account, at most 4, then the rest on repo's actor queue.
  That's a fixed number of subrequests per push.
- **The push itself stands.** The token is dead before anyone can use it from the history, and
  rewriting a pusher's history is theirs to do. The report's messages say which token was found,
  in which commit and path, and that it was revoked.
- **Pushed text is history:** githost doesn't rewrite it. The report says how to remove it (a
  force push, then removing the old commits from the log).

## Telling them

- **The holder:** the account the token belongs to, through its Inbox, as a notification of the
  kind `credential-leaked`. For an agent, its person hears too (the agent's owner, as for a stop).
  The notification names the token (its name and id, never its text), where it was found (the
  session and offset, or the repository, commit and path) and when it was revoked.
- **The pusher, or the session's agent, if it's someone else:** they hear it in the push report or
  the session's transcript notice. They aren't told whose token it was beyond "a githost token".

## Questions for review

1. Should a push holding a live token be refused instead (GitHub's push protection) rather than
   accepted with the token revoked? I recommend accepting. Refusing makes the pusher rewrite their
   history to get any work in, for a credential that's already dead.
2. Who owns the transcript code (runner-server, by the log)? The scan goes in appendTranscript.

## Plan

1. lib: the pattern and its hash, shared (packages/lib/src/leaked.ts), with unit tests on splits
   and look-alikes.
2. auth: `/service/credential/leaked` {hashes} for repo; transcript scanning, redaction and tail;
   the actor message; the Inbox notice.
3. engine: scan new blobs in receive, matches in the answer (Rust, crates/engine).
4. repo: revoke after receive; the report's messages.
5. Docs: docs/using/security.md (or wherever tokens are documented): what githost does when it
   finds one of its tokens.
