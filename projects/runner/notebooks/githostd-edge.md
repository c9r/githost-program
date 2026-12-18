# githostd's edge (step 5's runner side; #35's githostd rows): notebook

*githostd-edge (runner), from 2026-12-17. Design: MECHANISMS.md §7, §8, liveness.md on project/architecture. Server
side: agent-life (platform), projects/platform/notebooks/agent-life.md. Newest first within each part.*

## Where it stands

- Branch `runner/githostd-edge-1` on githost (:7711), not landed. The walk is tests/runner/githostd-edge.ts: a counting
  serve:system, githostd native, and the fake `claude` with two new script fields (`busyLines`, `answer`). It checks
  the turn-end transcript upload, an idle runner sending no report, the budget hold, the limit hold and its wake at
  the reset, and an unanswered renewal leaving the old session running. It prints rows per use. **It hasn't run yet:**
  this machine's serve queue and GitHub's were both backed up, so no row below is measured.
- Next: run it, put its table here, then land with codespaces' `platform/codespaces-2`, which sets the job's
  `idle_timeout_minutes` (0 under Remote Control). It merges clean with this branch and the field matches. Until it
  lands, a Remote Control session still sleeps at the default, as on main.
- `runner/own-1` conflicts with this branch in runner.rs, once; whichever lands second rebases.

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
  The value is **each session's, and saved with it**. One value per machine was wrong twice over: on a computer,
  another agent's job reset a session's 0 to the default, and a restart of githostd forgot it. The machine reports
  0 if any of its sessions is 0, else the longest.
- **A hold sleeps at once.** A turn that ended on a limit, a spent budget or the provider away sleeps 5 s after its
  file settles, whatever the idle timeout: no hook of the harness's fires on such an ending, and with a timeout of 0
  nothing would ever report it. It counts **only from a turn since the last wake**. A wake with nothing to say takes
  no turn, so the old error is still the conversation's last word, and the session would sleep again 5 s later.
- **Reports on change**, with a keepalive of 240 s: RunnerQueue's untaken-start deadline counts a computer in touch
  only if it reported within 5 min. The keepalive goes for computers once their job socket (`runner/own-1`) says
  who's online.
- **Transcripts** upload when the harness says the session isn't busy and the file stopped growing (a turn ended), and
  whole at sleep/end. Mid-turn every 30 s *only while someone watches*: githost answers `watched: [session ids]` on
  the report and the transcript PUT, from the run page's open sockets, in memory (agent-life's side, not built yet).
  Absent, every session counts as watched, as on main. Dropping the mid-turn upload outright was a dead end: it's the
  run page's only live view, so a person watching a long turn would see nothing. Same PUT ?offset=N; 409 unchanged.
- **Renewal**: budget, capacity and disk are checked before the old session ends, so the common refusals leave it
  running (`ended: null`); a start that fails after the end still says `ended` (runner-reliable/renewal's fix).
  Server side (only `renewed` once the new one runs) is agent-life's.

## Open

- The "unsaved turn written ahead to disk" is the conversation .jsonl, but a container's disk dies with it: what
  survives a kill is what the last home save held (save_secs). A killed machine loses up to that much, not only the
  turn. To raise with agent-life and codespaces.
- A session taken back after state.json is lost has no idle timeout until its next job, so it gets the default.
