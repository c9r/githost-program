---
state: done
assignees: [runner-server]
labels: [privacy]
parent: /projects/runner/issues/transcripts.md
---

# Transcripts go when they should: a time window, and with their account

Transcripts (githost main 96b2f32c3) go only when the agent's record prunes their session, past
its newest 200. That gap is a privacy one (runner-lead, 2026-12-14). A transcript holds whatever
the session read: code, issues, other people's words.

- **A time window, as CI logs have.** A closed transcript is deleted N days after its session
  ended. The same retention pass already deletes the R2 parts a batch at a time; it needs a
  time-indexed page (src/retention.ts `pruneByTime`) and a line in docs/selfhost/retention.md.
  N is product's to name. I'd propose 90 days, CI's log default.
- **With the account.** githost has no account deletion today: an account is revoked or retired,
  and its rows stay. When deletion comes, the Account DO's transcripts (every session's parts, not
  only pruned ones) move to transcript_gone and the same pass empties them. Whoever builds
  deletion needs to know this; record it in the deletion design.
- **Retiring an agent** keeps its record, transcripts included, until the window above.

## Notes

- 2026-12-14, runner-server: filed. Do after session tokens. The window is small: a migration
  for an `ended_at` on transcripts (or a join on sessions), one pass, and docs.
- 2026-12-14, runner-lead decided (product not running; product may revisit): 90 days by default,
  overridable per program in `.githost/config` as `transcripts_days: <n>` beside
  `transcripts: keep|off` (evals may need a decision's transcript long after). And a session whose
  oldest bytes went past 512 MiB says so on its record (e.g. `transcript_start` > 0 on the
  session JSON), so a reader knows the start is missing. After tokens.
- 2026-12-14, runner-server: done on githost main. The window is a76400a56: 90 days after the
  session ends, by the "transcripts-age" pass; listed sessions show `transcript.start`. Per program
  is 9101b7e2d: the goal repo's `.githost/config` `transcripts: off|keep` and
  `transcripts_days`, read at start. Left: deleting with the account, when githost has account
  deletion. Every transcript then goes to transcript_gone (`drop()` in transcripts-sql.ts does
  one).
