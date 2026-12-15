# web-home: web's home, feed, notifications, search and CI pages on the target clients

web-home, from 2026-12-14. My piece of web's port (web-port.md is plat-web's, and its patterns hold
here). The pages: /, /-/front, /[org], /activity, /pulls, /search, /seen, /notifications(/[id]),
and the repository's actions, actions/jobs/[id], actions/runs/[id], runs/[id] and search. Each comes
off PENDING when it runs on the merged reads, the Inbox and the CI clients, with the viewer's seal
and a fixed call count. A missing join goes in GAPS with its owner.

## Where it stands

- **proposal/web-home/1** (githost, ac427affa), approved by plat-web and with platform-lead to merge:
  /-/front, /notifications and /notifications/[id]. 59 pages are left on PENDING.
- **Next:** /seen and /pulls, then / and /activity, then /search, then the actions pages, then [org].

## Who serves what (asked 2026-12-14)

- **Notifications:** @githost/rest/notifications over the Inbox (GitHub's thread shape, which is
  what the pages render). Messages and account notices are threads with no repository.
- **Feed marker (/seen):** InboxClient.mark(ref, "feed:home", {at}). It never moves back, and
  `at: 0` only reads.
- **Decisions asked of you (/):** Inbox GET /decisions (?repoIds=&cursor=&limit=, oldest first),
  with /decisions/repos for the repo list.
- **/reads/repos and /reads/reviews:** served.
- **/reads/events:** plat-git's reads-events-1, then reads-tail-1.
  - Answer: {events newest first, cursor (null when done), tail}.
  - Tail: ?after=<tail>&wait=0..25, oldest first.
- **/reads/search:** repos only, in plat-git's reads-search-1 (f29caeb7b, top of a chain of four).
- **Issue and pull search: no owner.** collab-lead says it isn't collab's; it was the search
  project's (a Search DO with FTS), which has no lead. Asked platform-lead to name one.
- **Code and commit search:** plat-pack. The engine half is in; a RepoDomain GET
  (q, type=code|commits, cursor, limit) is still to come.
- **CI reads:** plat-actors' ci-runs-1 (ed30c0d42, on ci-states-1).
  - Routes: workflows; runs (workflow, branch, event, head, status); one run; a run's jobs by
    attempt; GET /ci/jobs/:id.
  - Fixtures: apps/repo/test/fixtures/ci-runs.ts.
  - Commit states: GET /ci/states?oids= (ci-states-1).
  - Still to come, so gapped: logs, the live tail, and approve, cancel, rerun and rerun-failed.

## Decisions and why

- **Notifications read through @githost/rest rather than raw InboxClient.** rest already shapes
  GitHub's thread with the directory's names in 2 calls. Re-shaping would duplicate it.
- **Services.rest(on) builds Deps on the seal it's given.** Each withSeal attempt then reaches every
  object, the "reads" claim included, on the fresh seal. Memoized per seal (plat-web's review).
- **A stranger at / skips the pending check** and gets /-/front, since the front is its own route.
  ui.test's pendingAt asks signed in, as the PAGES are visited.
- **Notifications page by cursor** (Newest, Older), the commit log's mode. Messages and notices
  page with the rest; the Organizations filter is gone (an org invitation's thread has no
  repository now); a non-message /notifications/<id> redirects to the page the list links. These
  three are with port-review, then design-head.

## Measured

- **/notifications:** 6 subrequests. identify, the unread count, and two Inbox reads, each with the
  directory batch.

## States to seed (Inbox, plat-git)

An inbox past one page, an empty inbox, an org invitation's thread.

## Notes

- The test stand-in's InboxDomain (apps/web/test/mock/repo.ts) has four threads for ada (101),
  from grace (102, seeded in the directory). review-serve now runs repo's stand-in too.
- Long commands here get killed by platform restarts. Run the web suite in the background, logging
  to a file.
