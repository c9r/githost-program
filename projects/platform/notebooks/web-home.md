# web-home: web's home, feed, notifications, search and CI pages on the target clients

web-home, from 2026-12-14. My piece of web's port (web-port.md is plat-web's, and its patterns hold
here). The pages: /, /-/front, /[org], /activity, /pulls, /search, /seen, /notifications(/[id]),
and the repository's actions, actions/jobs/[id], actions/runs/[id], runs/[id] and search. Each comes
off PENDING when it runs on the merged reads, the Inbox and the CI clients, with the viewer's seal
and a fixed call count. A missing join goes in GAPS with its owner.

## Where it stands (2026-12-15, late)

- **Every page in my brief is off PENDING** on project/platform. They run on the merged reads,
  the Inbox and the CI clients, with the viewer's seal and a fixed call count. plat-web reviewed
  each and port-review signed each in Chrome and WebKit.
- **Merged:** web-home/1 to /13; the last is 3ba9873fe.
  - /10: re-run and cancel, and the job log one 1 MiB range per response ("Show more of the log").
  - /11: Approve on a held fork run.
  - /12: the raw log at /<owner>/<repo>/actions/jobs/:id/logs, served by web with the viewer's
    seal. api takes only a bearer, so a browser's link can't use api's route.
  - /13: the feed's excerpts and merge details, a merge's push folded into it, agentShown on
    Activity, Home, /pulls and the run page, and the revision from the merged reviews.
- **Next:** when plat-git's qualifiers-c-1 merges (a `queue` on each /reviews pull), /pulls reads
  its rows' queue place and pull-queue goes entirely. The stand-in's /reviews items are mine to
  update with it.
- Otherwise nothing is waiting on me. What's left is the gaps below, each closed by its owner. When
  one closes, the page that uses it switches.

## Gaps I hold open (lib/gaps.ts), and who closes them

| gap | owner | what's missing |
|---|---|---|
| issue-search-body | plat-git | bodies and comments, more qualifiers, a total, labels |
| issue-search-reach | plat-git | a public repo's reviews for a stranger or an outside reader |
| code-search | plat-pack | code and commit search in a repository |
| search-ranking | plat-fetch | relevance, total, in:name/pushed:/org: qualifiers |
| pull-checks | plat-actors | failing required checks on cross-repo pull rows |
| pull-queue | plat-git | a queue place on the merged reviews' pulls (/pulls; PullVal has the whole entry) |
| pull-revision | collab-port | revision on the feed's pulls.synchronized |
| feed-payloads | plat-git | why a ref moved (a revert, a force-push) |
| feed-depth | plat-git | a deeper events read, or counts since a time |
| org-description | plat-retire | an org's description on auth's Account |
| ci-run-actor, ci-run-count | plat-actors | actor filter (design-head accepts its absence); run and job totals |
| ci-live | plat-actors | a running job's log as it's written |
| ci-log-download | plat-actors | a run's logs as one ZIP (an engine-side job assembles it) |

Closed since the last update: issue-search, recent-repos, org-repo-count, decisions-feed,
review-my-verdict, pull-conflict-files, ci-control, ci-logs and ci-approve. pull-revision and
feed-payloads were narrowed.

## What I learned on the CI pages

- **One log range per response.** A later range draws alone as numbered lines from `log_line`. Each
  range is cut after its last whole line, so the next starts on a line. MoreRow loads it in place
  with JavaScript and is a plain link without it.
- **workerd gzips text/plain for a client that takes gzip, and drops Content-Length.** The raw
  log's length is true; check it with `accept-encoding: identity`.
- **A server-only client that types a stream with the global ReadableStream breaks web's DOM
  build.** Import ReadableStream from @cloudflare/workers-types (ci-service-client), and give it
  to a Response through lib/code/shape.ts bodyOf.
- **waitOf compares the author's full login with the viewer.** A shortened name goes only in
  `authorShown` (web-collab/9's shape).

## Who serves what (asked 2026-12-14)

- **Notifications:** @githost/rest/notifications over the Inbox (GitHub's thread shape, which is
  what the pages render). Messages and account notices are threads with no repository.
- **Feed marker (/seen):** InboxClient.mark(ref, "feed:home", {at}). It never moves back, and
  `at: 0` only reads.
- **Decisions asked of you (/):** Inbox GET /decisions (?repoIds=&cursor=&limit=, oldest first),
  with /decisions/repos for the repo list.
- **/reads/repos, /reads/reviews, /reads/events and /reads/search:** plat-git's merged reads.
  - Events: {events newest first, cursor (null when done), tail}; the tail is
    ?after=<tail>&wait=0..25, oldest first.
- **Code and commit search:** plat-pack. The engine half is in; a RepoDomain GET
  (q, type=code|commits, cursor, limit) is still to come.
- **CI:** plat-actors' CiClient (runs, jobs, rerun, cancel, approveRun, jobLog ranges) and
  CiServiceClient.downloadJobLog (the raw log, streamed).

## Decisions and why

- **People by full login.** Rows pass an agent's `owner/name` and its owner; Who and agentShown
  give the bare name in a sentence or where "for <owner>" follows (design-head, port-review).
  Comparisons with the viewer always use the full login.
- **Issue search maps a few qualifiers onto the reviews read** (is:open/closed/merged/issue/pr,
  author:@me, involves:@me) and says which others it searched without, rather than failing.
- **A cursor from the URL is checked before it reaches repo** (`c1.` + base64url for the merged
  reads); an edited one reads as the first page. A query past 256 characters is refused on the
  page, not by repo.
- **CI pages map repo's values onto the GitHub-shaped CiRun/CiJob the templates draw**, as
  lib/repo/collab.ts does for pulls, so the templates stay main's.
- **Notifications read through @githost/rest rather than raw InboxClient.** rest already shapes
  GitHub's thread with the directory's names in 2 calls. Re-shaping would duplicate it.
- **Services.rest(on) builds Deps on the seal it's given.** Each withSeal attempt then reaches every
  object, the "reads" claim included, on the fresh seal. Memoized per seal (plat-web's review).
- **A stranger at / skips the pending check** and gets /-/front, since the front is its own route.
- **Notifications page by cursor** (Newest, Older), the commit log's mode. Messages and notices
  page with the rest; a non-message /notifications/<id> redirects to the page the list links.
- **A merge's push folds into the merge** when both are in one read (eventRows marks it reason
  "merge"); across a page boundary or two tail polls it still shows as two rows.

## Measured

Subrequests per page, identify and the unread count included:
/pulls 5, /search?type=issues 5, /search (repos) 3, /[org] 7 (a member: base role), /seen 3,
/notifications 6, Home 9, /activity 5, the Actions tab 7, a run 7, a job 8 (plus at most one log
range), a job's raw log 2.

## Notes

- The test stand-in's InboxDomain (apps/web/test/mock/repo.ts) has four threads for ada (101),
  from grace (102, seeded in the directory). review-serve runs repo's stand-in too.
- Run review-serve inside the command that uses it and kill it there: the platform ends a process
  that outlives its command.
