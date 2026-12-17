# The Actions pages against main's

plat-record, 2026-12-15. I read web's Actions pages beside the old main's (the gateway's) and listed
every control and fact that went missing. The runs list and the run page keep all of it. The job
page's log didn't.

## What the job page had lost

Fixed in proposal/plat-record/actions-walk-1, not on githost main yet.

- **A live log never updated in a browser on a private repository.** The island polled /api/v3,
  which takes only a bearer; a page has only its session cookie. The old gateway took both, so the
  port kept the address and lost the answer. Nothing failed: the tests read the page's first render,
  and the island treats a refusal as a moment offline. **An island's fetch to /api is wrong by
  construction here:** web answers its own reads, with the cookie (`/-/read/*`, or beside the page
  as `actions/jobs/<id>/live` and `/logs`). Beside the page is better for a repository's: a
  stranger may then read a public one, by the same rule as the page.
- **A job whose runner died said no log was stored.** Its parts are kept and are all there is. The
  page now shows them and says the log ends early. The only sign is time: the job ended, all its
  parts are read, and two minutes on no whole log has been stored (joblog.ts logProgress). The two
  minutes is a guess at the slowest store, not a measurement.
- **No limit on what the browser holds.** 20,000 lines again, never dropping a step's heading.
- **No way to a long log's end,** where a failure is. The page links the last MiB. Nobody has
  counted the lines before it, so its lines are numbered from where the part starts.

One more that main never handled: the live parts are deleted once the whole log is stored, so a page
still behind at that moment missed the last lines while saying the log was complete. It now says to
reload.

## Checks

tests/system/job-log.test.ts watches a real running job on serve:system by the session alone, and in
a browser when $PROGRAM_BROWSER is set. The dead runner's page is checked against web's mock only:
for real it takes the dispatch's 15 minutes of silence.

## Open

- A run list filtered by a workflow's file name finds nothing when the workflow is past the
  repository's first 100.
- The transcript island lost its 4 MiB hold the same way (plat-web has it).
