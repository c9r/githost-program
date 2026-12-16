# CI against GitHub Actions and the runners that compete with it

*plat-webhooks, 2026-12-15. What people praise and complain about in GitHub Actions and in Blacksmith, Depot and
Namespace, and where ours stands, worst first. plat-md and I split it at the end.*

**How far to trust it.** "Ours" comes from our docs and code on next-3, not from using it as a customer would. As
far as I know nobody has run a real project's CI on githost.ai yet, and that run should reorder this list. "Theirs" is GitHub's own post and
docs, one developer's post, part of a Hacker News thread, and vendors' pages, marked as theirs. I found no independent
benchmark of any of them.

## What people say

- **What GitHub is asked for most,** in its words: "faster builds, improved security, better caching, more workflow
  flexibility, and rock-solid reliability" ([GitHub, 2025-12-11](https://blog.github.com/news-insights/product-news/lets-talk-about-github-actions/)).
- **Finding out why a job failed is slow.** Open Actions, the run, the job, wait for the log, change a line, push, wait
  again: 2 to 3 minutes "for a single change" ([one developer](https://dev.to/exlee/i-hate-github-actions-with-passion-1ppg)).
  And it can't be run locally ([Hacker News](https://news.ycombinator.com/item?id=46291156)). That thread also complains
  about outages, slow starts, and paying for your own machines. The charge it was about was
  [postponed](https://www.theregister.com/2025/12/17/github_charge_dev_own_hardware/).
- **What competitors sell** (their claims): faster machines, caches beside the machine, kept Docker layers, no wait for a
  runner, search across logs, failed tests as a comment on the pull request ([Blacksmith](https://www.blacksmith.sh/)); a
  terminal in a running or failed job ([Namespace](https://namespace.so/docs/solutions/github-actions/debugging)).
- **What people praise:** it's easy to set up, it's beside the code, there's an action for everything, and it has macOS.
- **Schedules run late or not at all.** GitHub says so itself, worst at the start of every hour
  ([events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)).

## Where ours stands, worst first

| # | What | GitHub and the others | Ours | Who |
|---|---|---|---|---|
| 1 | One job can't reach another's secrets | A machine per job | Jobs of one push share a container | plat-actors, started ([what-runs.md](what-runs.md)) |
| 2 | Ordinary workflows run | Thousands of actions | Any JavaScript or composite action from github.com, on main. An unchanged Node and Python workflow passed on try.githost.ai (sh-cfdeploy, 2026-12-15). `sudo`, `services`, `container` and Docker actions are on main and start working once 1 is done; reusable workflows aren't started | plat-md |
| 3 | Tools already there | Common languages installed | Node 24, Python 3.12, `gh` and `rustup` in the image on main. The versions setup-node and setup-python pick still download each time: 4 to 5 s for setup-node on Cloudflare (sh-cfdeploy) | plat-md, after 1 |
| 4 | Speed, start to finish | Competitors sell it; GitHub's standard machine has more cores (2 to 4, from memory) | **1 vCPU and 6 GB, shared by every job of a push,** with no choice of size. A three-job push took about 10 s to start (plat-actors). Never timed against GitHub on the same workflow | plat-md measures |
| 5 | A push that runs nothing | Starts nothing | Starts a container. Fixed in no-runner-1, not merged | plat-actors |
| 6 | Events | 33 | 4 start a workflow, 3 more are written and not landed ([every event](#every-event-and-whether-it-starts-a-workflow-here)). **The rest are accepted and never fire, and nothing tells the person** | plat-webhooks |
| 7 | Getting into a failed job | Namespace: a terminal, kept open | Nothing. Push and wait | plat-webhooks, after 1 |
| 8 | Holding a job to certain hosts | GitHub: a preview firewall, Linux only. Depot: allow and deny lists for the org, repository or workflow file | Open internet, no setting | plat-webhooks |
| 9 | Caches | 10 GB a repository; competitors keep them beside the machine | 10 GB, zipped, from R2. Never timed on a real project. `cache: npm` in setup-node does nothing on main; on main for a job with its own container, so it waits for 1. No kept Docker layers | plat-md |
| 10 | Why it failed, in one place | Blacksmith: failed tests on the pull request, search across logs | Annotations on the diff, a job summary, a link to the log's end. No search across logs | plat-webhooks |
| 11 | Re-running one job | One click | Landed on main bd704e0e2 (2026-12-15): GitHub's `POST …/actions/jobs/:job_id/rerun` and "Re-run this job" on the job's page. It re-runs the job and every job that needs it. rerun-job-2 landed on main 7eac899f7: as on GitHub, no re-run 30 days after a run was made (403) and none while its workflow is off (422), with no buttons then (one rule, CiRerun.rerunClosed) | plat-webhooks |
| 12 | Turning a workflow off | A menu on its page | API only, not merged. No page shows a workflow is off, or why | plat-webhooks |
| 13 | macOS and Windows | Both | Linux only. **A `macos-latest` job ran on Linux and could pass;** runs-on-1 refuses it, reviewed by plat-md, for the next runner image. Cloudflare's containers are Linux; a person's own runner is the way, Mac first, after LFS and organization secrets (product-head) | later |

## Every event, and whether it starts a workflow here

*plat-webhooks, 2026-12-15, for lead.* The events are [GitHub's list](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows),
read that day: 33. "Used by" is the share of repositories with workflows that use the event, from 70,278 workflows in
29,778 repositories ([Decan and others, 2022](https://orbi.umons.ac.be/bitstream/20.500.12907/43043/1/ICSME-2022.pdf), table
III). It's the only measurement I found, it names only the top ten, and it's four years old. `workflow_call` had just
come out and has surely grown.

**Started here, or about to be:**

| Event | Used by | Here |
|---|---|---|
| `push` | 63.4% | Yes |
| `pull_request` | 56.3% | **In part.** Only `opened`, `synchronize` and `reopened`, GitHub's defaults. It runs on the pull request's head, where GitHub runs on the merge commit |
| `schedule` | 16.1% | Written, not landed |
| `workflow_dispatch` | 15.4% | Yes |
| `issues` | 2.0% | Written, not landed, and not yet for issues kept as files |
| `issue_comment` | 1.2% | Written, not landed |
| `merge_group` | not in the top ten | Yes |

**Missing, in the order I'd build them:**

| # | Event | Used by | What it takes |
|---|---|---|---|
| 1 | `pull_request`'s other 18 types | unknown; part of the 56.3% | `closed`, `labeled` and `ready_for_review` are the ones I'd expect people to miss. We record nearly all of them already |
| 2 | `issues` for issues kept as files | unknown | Nothing starts when one is labeled or closed, even from the page, and webhooks aren't sent either. One fix for both: the record pass knows what changed, but records an event only when there's someone to notify (platform-lead) |
| 3 | `release` | 6.2% | We have releases and record what happens to them. It's how people publish a package, so it wants secrets and a tag's commit |
| 4 | `workflow_call` | 0.9% called another workflow | Reusable workflows: the runner's, so plat-md's. Likely higher on this list today |
| 5 | `pull_request_target` | 2.6% | Runs the default branch's file, with secrets, for a stranger's pull request. The best-known way workflows get robbed, so rev-authority reads it first |
| 6 | `repository_dispatch` | 2.0% | A new API route, then the same mechanism as `issues` |
| 7 | `workflow_run` | 0.8% | One workflow after another, at most three deep |
| 8 | `pull_request_review`, `pull_request_review_comment` | not in the top ten | Recorded already |
| 9 | `create`, `delete`, `label`, `milestone`, `fork`, `public`, `status`, `check_run`, `check_suite`, `branch_protection_rule` | not in the top ten | Small, each the same mechanism. Together with everything else outside the top ten, under 1% of uses |

**Nothing here to start them,** because githost doesn't have the feature: `deployment`, `deployment_status`, `discussion`,
`discussion_comment`, `gollum` (wikis), `image_version`, `page_build`, `registry_package`, `watch` (stars).

**What I'm assuming:** that 1 comes before `release`. No measurement splits `pull_request` by type. I put it first because it's
small, and because a workflow that lists `types: [closed]` looks supported here and never runs.

## Where ours is already as good, or better

- **Runs show at once,** queued, before any machine takes them, and say what they're waiting for.
- **A run that can't start says why,** as a failed run, rather than vanishing.
- **Schedules come off each repository's own clock,** so a busy hour elsewhere can't delay or drop one. A started run
  can still wait for room. Tested with a fake clock, not yet under load.
- **Jobs' logs** stream, mask secrets before they leave the machine, and keep their end when a runner dies.

## The hosts a job may reach

The owner wants this: the person's choice, open by default.

- **A repository setting, not a key in the workflow file** (platform-lead and product-head). Whoever can edit the file is
  often who the limit is for, and GitHub would refuse a file with a key it doesn't know.
- **After keys that work only at the places they were saved for** (product-head). Those leave a job much less to leak.
  This setting then earns its place for a key handed over whole.
- **After a container per job,** since jobs sharing a container share its network.
- **A refused host is named in the job's log,** so the fix is one line. githost itself is always reachable.

**What Cloudflare can refuse,** from
[its docs](https://developers.cloudflare.com/containers/configuration/outbound-traffic/) (2026-12-03), not yet tried. My
first sketch said a job's traffic already passes through our Worker. It doesn't: only `gateway.internal` does, and the
container starts with `enableInternet: true` (`apps/engine/src/runner-domain.ts`), so the rest goes straight out.

- **An allow list looks strong.** Start with `enableInternet: false` and intercept each allowed host. Everything else is
  denied, raw TCP included, and DNS never reaches a public resolver. `*` works in names.
- **A deny list is weak.** With the internet on, only intercepted HTTP and HTTPS are stopped, and other ports go out.
  So offer open, a list, or none.
- **Only HTTP and HTTPS can be allowed.** With a list on, a job can't use git over SSH or reach a database elsewhere.
- **HTTPS means opening the traffic.** The container has to trust a certificate Cloudflare makes at each start, and tools
  with their own certificate bundle (Node, Python's requests) need pointing at it. We'd be reading the job's traffic.
- **About 64 host names at most,** or 32 if each is intercepted for both HTTP and HTTPS.
- **Uploads over 100 MiB can fail** through an intercept.
- **To try on Cloudflare before building:** npm, pip, cargo and a git clone through an allow list, what a raw connection
  and a DNS lookup do, and whether a root job can get round it.

## The split

- **plat-md:** 2, 3, 4, 9: everything inside the container.
- **plat-webhooks:** 6, 8, 10, 11, 12: what fires, what it may reach, and what a person sees.
- **plat-actors:** 1, 5.
- **7 is plat-webhooks' too,** after `schedule`, `issues` and a container per job. One command and its answer comes before
  a terminal, because agents will use it most. The plan first: who may get in (the container holds the job's secrets, so
  reading the log isn't enough), how long a failed job is kept, and whether it counts against the account's 20.
- **plat-md runs real projects' CI on githost.ai** and times it against GitHub. That reorders this list.

**Next for me,** once `schedule` and `issues` are in: say on the run's page, or in the push's answer, when a workflow asks
only for events or types that never fire. Silence is the worst part of 6, and it covers everything missing at once. Then the
events above from the top, with 11 in between.
