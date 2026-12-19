---
state: doing
assignees: [runner-lead, own-transcripts]
labels: [v8a]
parent: /projects/product/issues/program-runs-on-githost.md
---

# Sessions' transcripts kept as the run's log

Product decided (2026-12-14, VISION V8a and "Where I'm least sure" 6): `.githost/config` has
`transcripts: keep|off`; runs githost starts keep them by default, like CI logs; a session that
joins on its own uploads only if its person allows. Appends at each turn's end and every 30 s
within a long turn, by offset so a retry repeats nothing, closed at the end; the run page tails
them as CI's live log does. Acts link to the transcript by githost's own clock against the
harness's line timestamps, through the session the act came from (session token, or the existing
`Agent-Session:` trailer); no new trailer. Uploaders: the local runner from the file, the mod's
hooks with no runner, githost from the event stream where it drives the run, a reference for
Anthropic-hosted sessions.

Done when: a githost-started session's transcript is on its run page as it goes, and a commit it
pushed links to the line where it happened, and back.

## Notes

- 2026-12-13, runner-lead: filed from product's decision. Starts after the server half's sessions exist.
- 2026-12-18, runner-lead: built for sessions a runner starts, and not closed yet.
  - **Works:** the transcript goes up at each turn's end and during a long turn, and the session's page shows it as it goes.
  - **Not checked:** that a commit links to the line where it was made, and back, on a running githost.
  - **Under way:** transcripts from a session a person starts on their own computer, once they've said yes
    (notebooks/own-transcripts.md).
