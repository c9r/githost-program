# githostd's edge (step 5's runner side; #35's githostd rows): notebook

*githostd-edge (runner), from 2026-12-17. Design: MECHANISMS.md §7, §8, liveness.md on project/architecture. Server
side: agent-life (platform), projects/platform/notebooks/agent-life.md. Newest first within each part.*

## Where it stands

- Branch `runner/githostd-edge-1` on githost (:7711). Unit tests pass (105). Not yet walked against serve:system.
- Next: walk it on serve:system with githostd native and the fake `claude` (crates/githostd/tests/fake-claude.ts,
  extended with budget/limit turns), measure rows per use, then ask platform-head to land.

## Decisions

- **Base: proposal/runner-tunnel/3** (typed report, cause.rs, harness.rs `turn_end`). It already made a budget
  refusal `waiting`/`budget-spent` (so proposal/runner-cloud/budget-hold is subsumed; its text match is kept as a
  fallback beside the gateway's `budget_exceeded_error`). Changed: `message` is githostd's own sentence per cause,
  never the harness's text (which may quote the conversation); the harness's words stay in records.jsonl, not echoed.
- **idle-truth kept**: idle is the newest write among the session folder's conversations, and a session whose writes
  can't be seen waits the long bound (30 min).
- **rc-awake not landed as written** (an exemption naming Remote Control). Instead the idle timeout is the job's
  `idle_timeout_minutes` (agreed with codespaces: start/fresh/resume/wake; absent = configured default, 0 = never).
  githost sets 0 when a client it can't hear is enabled. Nothing in githostd names the client.
- **Reports on change**, with a keepalive of 240 s: agent-life says RunnerQueue's untaken-start deadline counts a
  computer in touch only if it reported within 5 min, until own-runner's socket carries liveness. Drop the keepalive
  then (tell agent-life).
- **Transcripts** upload when the harness says the session isn't busy and the file stopped growing (a turn ended), and
  whole at sleep/end. The 30-s mid-turn upload is gone. Same PUT ?offset=N; 409 recovery unchanged.
- **Renewal**: budget, capacity and disk are checked before the old session ends, so the common refusals leave it
  running (`ended: null`); a start that fails after the end still says `ended` (runner-reliable/renewal's fix).
  Server side (only `renewed` once the new one runs) is agent-life's.

## Open

- The "unsaved turn written ahead to disk" is the conversation .jsonl, but a container's disk dies with it: what
  survives a kill is what the last home save held (save_secs). A killed machine loses up to that much, not only the
  turn. To raise with agent-life/codespaces after the walk.
