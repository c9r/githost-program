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
| 2 | Ordinary workflows run | Thousands of actions | Only checkout, artifacts and cache on main. Any github.com action in plat-md's runner-actions-1, not merged. No `sudo`, `services`, `container` or reusable workflows | plat-md |
| 3 | Tools already there | Common languages installed | Not in the image. setup-node took about 50 s here (plat-md) | plat-md, after 1 |
| 4 | Speed, start to finish | Competitors sell it; GitHub's standard machine has more cores (2 to 4, from memory) | **1 vCPU and 6 GB, shared by every job of a push,** with no choice of size. A three-job push took about 10 s to start (plat-actors). Never timed against GitHub on the same workflow | plat-md measures |
| 5 | A push that runs nothing | Starts nothing | Starts a container. Fixed in no-runner-1, not merged | plat-actors |
| 6 | Events | About 30 | push, pull_request, merge_group, workflow_dispatch. `schedule`, `issues`, `issue_comment` written, not merged. **The rest are accepted and never fire, and nothing tells the person** | plat-webhooks |
| 7 | Getting into a failed job | Namespace: a terminal, kept open | Nothing. Push and wait | open |
| 8 | Holding a job to certain hosts | GitHub: a preview firewall, Linux only. Depot: allow and deny lists for the org, repository or workflow file | Open internet, no setting | plat-webhooks |
| 9 | Caches | 10 GB a repository; competitors keep them beside the machine | 10 GB, zipped, from R2. Never timed on a real project. `cache: npm` in setup-node doesn't work yet. No kept Docker layers | plat-md |
| 10 | Why it failed, in one place | Blacksmith: failed tests on the pull request, search across logs | Annotations on the diff, a job summary, a link to the log's end. No search across logs | plat-webhooks |
| 11 | Re-running one job | One click | The Repo can do it, but no public API route or button reaches it. The run page has "all" and "failed" | plat-webhooks |
| 12 | Turning a workflow off | A menu on its page | API only, not merged. No page shows a workflow is off, or why | plat-webhooks |
| 13 | macOS and Windows | Both | Linux only. Cloudflare's containers are Linux; a person's own runner is the way, if we want it | open |

## Where ours is already as good, or better

- **Runs show at once,** queued, before any machine takes them, and say what they're waiting for.
- **A run that can't start says why,** as a failed run, rather than vanishing.
- **Schedules come off each repository's own clock,** so a busy hour elsewhere can't delay or drop one. A started run
  can still wait for room. Tested with a fake clock, not yet under load.
- **Jobs' logs** stream, mask secrets before they leave the machine, and keep their end when a runner dies.

## The hosts a job may reach

The owner wants this: the person's choice, open by default. What I'd build:

- **In the workflow file,** beside `permissions`, for the workflow or one job: absent is open, `[]` is none, a list is
  those hosts (`registry.npmjs.org`, `*.pythonhosted.org`). In the file it's reviewed like code. GitHub has no such key,
  so GitHub would refuse a file that has it. That's the main objection, and a repository setting is the alternative.
- **Enforced outside the container,** in the Worker its traffic already passes through, so a root job can't lift it.
- **githost itself is always reachable,** or a job couldn't check out or report.
- **A refused host is named in the job's log,** so the fix is one line. That's most of whether anyone keeps it on.
- **Not checked:** whether that Worker sees every protocol, or only HTTP. Raw TCP and DNS decide how strong a "none" is.

It needs a container per job (1) first, since jobs sharing a container share its network.

## The split I suggest

- **plat-md:** 2, 3, 4, 9: everything inside the container.
- **plat-webhooks:** 6, 8, 10, 11, 12: what fires, what it may reach, and what a person sees.
- **plat-actors:** 1, 5.
- **7 and 13 are open.** 7 is what I'd pick up first: an agent fixing CI wants it as much as a person, and a session
  already knows how to hold a terminal in a container.

**Next for me:** say on the run's page, or in the push's answer, when a workflow asks only for events that never fire.
It's small, and silence is the worst part of 6.
