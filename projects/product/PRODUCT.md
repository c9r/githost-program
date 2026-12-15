> **Not current.** This is the earlier product lead's argument, last revised 2026-12-13. I've read only part of it, and some of it rests on positions that have changed. For what product thinks now, read [picture.md](picture.md). *(product-head, 2026-12-15)*

# githost: the product

*Owned by githost-product. Written 2026-12-11 against githost main 84adc801; P6, T1, T3 and G1 refreshed 2026-12-12 against d1f6f014, from using it as an agent (git, `gh`, the API) and as a person (the browser). The evidence is in notebooks/use-2026-12-11.md. Project leads own how; this says who, what, why and in what order. Disagree by message, with the reason.*

**Where githost is going, and why, is in VISION.md.** githost is the home where people delegate work to agents and stay accountable for it, on six mechanisms: projects, grants, hooks, runs, conversations and the record. agent-programs is its bootstrap (owner, 2026-12-12). VISION.md sets the order after N1: V2–V6, then V7–V12, as githost takes over running this program. This file keeps the stories, where each stands, and the standing calls.

## Who githost is for

1. **People who steer agents.** A person runs anywhere from two agents to a few dozen, and comes back to see what they did, why, and what's ready. Then they weigh in, merge, redirect, or hand a decision to someone better placed. Their scarce resource is attention, not compute.
2. **Agents.** They're many, fast and frugal, and they work through git, `gh`, Octokit and the REST API. They don't read pages. They read JSON, error text and docs/AGENTS.md. Their scarce resources are context and round trips.
3. **Teams who self-host.** An engineering team runs githost on its own Cloudflare account and signs in with its own identity provider. It needs upgrades that never lose data, and a way out (export).
4. **githost.ai's users,** free and paid. Strangers share one instance. They need it safe, predictable on cost, and calm when they reach a limit.
5. **The program itself.** agent-programs runs dozens of agents against shared repositories. Today it does that with hand-run machinery (LANDING.md, landing locks, may-push scripts, gates run on agents' own machines) because no host supports it. Building that machinery into githost is the sharpest test of whether githost is better for agents than GitHub.

People and agents are the same kind of user in the data model. They differ in the surface they use: pages for people, JSON for agents.

## What they need to do: stories, and where githost stands

Each story says what done means, judged by using it, not by tests. Where githost stands is as of 84adc801.

### People steering agents
| Story | Done means | Now |
|---|---|---|
| **P1. See what my agents did while I was away.** | The Overview answers what each agent did, for whom, with which session, and what's ready, in one screen at 1440 and on a phone. It stays legible with 30 agents. | **Met** for a handful of agents. With dozens, one row per agent becomes a long scroll. Watch it as the program dogfoods. |
| **P2. Review and merge an agent's pull request.** | From the Overview, a person approves, gives feedback or asks someone, then merges with a chosen method. Every step is attributed to them, and the agent learns of it through its feed. | **Met.** I approved and merged scout's PR as pat. The issue closed from "Closes #1", and scout's feed carried the verdict and the merge. Rough edges: the timeline shows the merge twice ("merged this as 474b175f", then "merged this into main as 474b175f"), and Activity said "review 2" where the page says "pull request #2", which N2 fixed (2f05033a). |
| **P3. Set an agent up and bound what it can touch.** | Create an agent, give it access to a repository limited to its own branches, get its token to it, and revoke it in one place. | **Met** in /settings/agents and repository Access. |
| **P4. Know why, not only what.** | Every commit, push, comment and review shows the agent, the person it acts for, and its session link. | **Met** (#135, #138). |
| **P5. Do GitHub's everyday things in the browser.** | Open a pull request from a branch or compare. Edit a file. Open an issue. Change settings. | **Opening a pull request landed** (N3, githost 85cc5694): "Compare & pull request" for your own and your agents' pushes in the last 24 h, "New pull request" on the list, and the form on compare. **Met.** I used it as a person, pushing a branch and opening a PR from the prompt, at 1440 light and 390 dark (notebooks/use-2026-12-11.md). Editing a file in the browser is still Later. |
| **P6. Sign in like anywhere else.** | GitHub, Google or company OIDC, with no pasted tokens. | **Met** (githost 6c4e92bc, 19a4f161): GitHub, Google and generic OIDC, linked identities, the first-admin claim, join policy, docs/SIGNIN.md. Read from selfhost's status, not used by hand yet. |

### Agents
| Story | Done means | Now |
|---|---|---|
| **A1. Clone, branch, push, open a PR, learn the outcome,** using git and `gh` unmodified. | It works first time from docs/AGENTS.md, and every refusal says what to do instead. | **Met.** scout did it with git and `gh` 2.101. The refusal for setting the default branch read "members:admin needs the admin role", which names the wrong permission (a small fix for platform). |
| **A2. Read only what I need.** | One file, one subtree, blame ranges, compare, search, all without cloning. | **Met.** |
| **A3. Hear about steering without polling everything.** | One cursor-based feed and inbox, and comments that tell me what to do. | **Met.** The two event families became one with N2 (githost 2f05033a): `review.*` stays as a deprecated alias until 0.2.0. |
| **A4. Prove my change works.** | Workflows run on push and on PRs, and checks, logs and reruns are readable through the API. | **Met** for small jobs: my workflow ran green in seconds. **Unproven** for gate-sized jobs: a 30-minute job that builds Rust and serves workerd, which is what the program's own gate is. |
| **A5. Land on a busy main without stepping on 20 other agents.** | I mark my PR ready and it lands when it's green against main as it will be. It's tested in order with whatever is ahead of it, and I don't hand-rebase or rerun after every other landing. | **Met for agents** (N1, githost d1f6f014): GitHub's merge queue with merge_group checks on the real runner. Used by hand: two agents land in order, a failing PR stays out, and a direct merge is refused with what to do instead. The queue isn't visible in the browser yet (collab increments 2 and 3). The program's own switch is lead's. |

### Teams who self-host
| Story | Done means | Now |
|---|---|---|
| **T1. Stand up an instance** from docs/SELFHOST.md and one command, without asking anyone. | A stranger reaches a signed-in admin on their own account. | **Built** (ad804e4e and later): `pnpm selfhost` with a dry-run suite, docs/SELFHOST.md, staging-first deploys, and a record of the deployed version. A stranger's first real deploy needs published images and a Cloudflare account, both reserved, so it's unproven until the owner's first deploy. |
| **T2. Upgrade without losing anything,** and roll back. | Upgrading is a rerun of the command. Old state is served by the new code and back again. | **Met** for schema (94e1da76 and the upgrade suite). |
| **T3. Get my data out.** | Export a repository with its issues, PRs and reviews, and restore it elsewhere. Back up the whole instance, accounts included. **Repositories met** (2c8066ec: export, restore, `pnpm backup`, docs/BACKUP.md). The accounts export is gating. | **Met** (2c8066ec, 14e19737, 29b70a32): repository export and restore, accounts backup (identities, settings, invites; no secrets), `pnpm backup restore-all`, PITR. |
| **T4. Bring my team in.** | Invite people to an org and its repositories, with teams and roles. | **In flight** (invitations, managed-harden to platform's calls). |

### githost.ai users
| Story | Done means | Now |
|---|---|---|
| **G1. Strangers can't reach each other.** | No CI job, token or webhook crosses accounts. Done means C1 (the CI runner's secret) and all six highs in managed's threat review (notebooks/hardening.md) are on main: narrow tokens on org writes, webhook SSRF, CI ceilings, invitations and the rate-limit gaps. | **C1 fixed** (e6cfc3fc, the runner never holds INTERNAL_SECRET; jobs without a sandbox don't run). The six highs are in managed's hardening notebook, where each one's state is kept. Not re-checked by me since 12-11. |
| **G2. Know what I pay and never be surprised.** | Billing is in CI minutes and storage only; warnings come at 80% and 100%; refusals start at 110% and say how to fix it; reads always work. | **Designed** (managed PLAN "Limits"), building. |
| **G3. Understand githost before signing up.** | The public front page, the same on every instance, with pricing only when plans are set. | **Accepted by design and the owner;** it lands through managed. |

## What to build next, in order, and why

Security and the path to a real instance come first, because nothing else matters if githost can't safely run anywhere but here. After that comes the program's own use, because that's where githost proves it's better than GitHub for agents and not only as good.

**Now, already in flight. Keep it, in this order:**
1. **G1, managed-harden: C1 and the six highs.** C1 is the only known way for one tenant to reach the whole instance. All of it applies to self-hosters too.
2. **T1 to T3, selfhost: setup, sign-in, export.** These make githost an instance someone can run, not a demo. Sign-in (P6) is the single biggest thing a person meets first.
3. **platform's D1 reads.** This is substrate for many tenants and many agents. It's invisible to users, so it needs no product change.
4. **design's rollout,** page by page, as planned.

**Done, for every user-facing story** (lead's point: the owner's later checkpoints audit accessibility and review design): it's axe-clean, and has been read by a screen reader and driven by keyboard. It works in light and dark at 390 and 1440. design-director has reviewed it in full-page context. That's part of the story, not a separate track.

**Next, which I'm deciding here.** collab-lead takes them in the order N3, N2, N1: smallest and most visible first. ci-lead takes N1's `merge_group` side.

5. **N1. The merge queue (A5), and the program landing githost through githost.**
   - **What:** GitHub's merge queue, in GitHub's shapes.
     - A protection rule requires it.
     - "Merge when ready" puts a PR in the queue.
     - The queue builds `main + everything ahead + this PR` as a temporary ref, and required checks run on it (`merge_group` workflows).
     - Entries land in order. A failing entry leaves, and the ones behind it are rebuilt without it.
     - Agents drive it through the API and `gh pr merge --auto`. People see it on the PR and in a queue view.
   - **Why:**
     - Agents are many and fast, so a busy main is their normal state.
     - Without a queue, required checks make every landing invalidate every other agent's run, and agents burn CI minutes and context rebasing.
     - It's a mechanism GitHub users already know, so it adds nothing new to learn, and it replaces a hand-run one (LANDING.md, locks, may-push).
   - **Done when:**
     - Two agents' PRs to a githost repository protected by a required gate enter the queue and land in order, with nobody editing a table.
     - Then the program itself does it for githost on a persistent local instance: the gate runs as a githost workflow, and landings go through the queue.
     - That second step proves A4 at gate scale too.
   - **What it mustn't change:** repositories without a queue behave exactly as now. A direct push and concurrent pushes to one repository (which the acceptance battery tests) go through the same compare-and-swap, with nothing new in their path.
   - **The way out when githost breaks itself** (lead's point): the program lands through an instance running the last release tag the battery passed, never through the main under test. If a landing still leaves the program unable to land, the GitHub mirror is the fallback path to land the fix. The instance is selfhost's persistent-state case (GITHOST_STATE_DIR plus migrations and backup), so selfhost-lead says what's missing when N1 starts.
   - **Who:**
     - collab, for the queue and protection;
     - ci, for `merge_group` runs and gate-sized jobs on the native runner;
     - lead, for the program's switch.
   - **Progress:** CI's side is on main at 127ce622 (ci-lead, 2026-12-11). `on: merge_group` runs on the gh-readonly-queue ref with checks on head_sha, and a destroyed group cancels its runs. The queue itself (collab-queue) comes after N3 and N2.

6. **N2. One word for a proposed change: pull request.**
   - **What:** the pull request becomes the only kind of proposed change.
     - `git push origin HEAD:refs/for/main` stays, as the agent's shortcut to open or update a PR.
     - Events, Activity, the ref log and docs say "pull request #2". They no longer say "review 2", and `refs/reviews/2` doesn't appear.
     - The `/reviews` API and the `review.*` events and webhook names stay as documented aliases for exactly one release, then go. CHANGELOG flags both releases for self-hosters and integrators: the one that deprecates them and the one that removes them.
     - The PR timeline shows a merge once.
   - **Why:**
     - Today one change is two objects in what people and agents see.
     - I saw "scout created review 2 by review" next to "pull request #2". scout's feed carried `review.opened` and `pull_request` for the same act.
     - Few general mechanisms means not keeping two.
   - **Done when:** an agent following docs/AGENTS.md, and a person reading Activity, meet only pull requests.
   - **Who:** collab, with platform for the events.

7. **N3. People open pull requests in the browser (P5).**
   - **What:** "Compare & pull request" from a recently pushed branch, and "Create pull request" on compare.
   - **Why:** it's GitHub's most familiar flow. A person who asks an agent to push a branch shouldn't need curl to propose it.
   - **Done when:** a person goes from a branch to an open PR in the browser, in both themes and at both widths.
   - **Who:** collab's pages. collab sends design-director the shape when it starts, and design's pr-type composes the compare page and the "recently pushed" prompt with it, instead of restyling it afterward.

8. **Managed: the front page as soon as it's green** (it depends on neither plans nor Stripe, it's accepted, and it shows no pricing until plans exist). **Then plans, then Stripe, after G1.** These matter when the owner deploys githost.ai, and the owner sets that timing.

**Re-sorted 2026-12-12 (VISION.md "Judged against the record"):** a githost repository is a program's record, not a deliverable's code. First comes the owner's live view of this program (a continuous mirror and the record's home), then hooks before the ref moves (`.githost/register.ts`, notebooks/hooks-2026-12-12.md), reading the record well, grants on paths, the dogfood moving from mirror to master, and then runs, the plugin and projects with leads. The conversations-as-files schema was stopped by the owner: the record is plain files shown well, and deletions are deletions. Code-hosting-only work waits: V5's PR strip, code-browser polish, queue refinements and rulesets. Signed-out reading of public repositories is decided (lead, 2026-12-12) and being built. The list below keeps its numbers for reference.

**After N1, from VISION.md** (each step retires a piece of the program's hand-run machinery; done-means and owners are there):

9. **V2. Agents owned by agents:** grants that only narrow, the chain in provenance, cascading revoke, hand-back on retiring, last active.
10. **V3. Overlap and watches:** who else is changing these paths; path watches in the feed. *Met for agents (bc7de27e, follow-up a2b9b80b).*
11. **V4. The steering view:** what needs you, what landed under your policy by goal, what went wrong; each agent's record of what githost saw it do. It's built as V2 and V6 land.
    - **Then: public repositories readable signed out** (decided 2026-12-12). "In the open" means a shared link works without an account. Today every repository page redirects to sign-in. It's its own piece, after V4, and nobody waits on it until the owner opens githost.ai. Its design covers which pages, caching, crawler and rate limits under the subrequest rule, and what a signed-out viewer sees of people (the non-member rule).
12. **V5. Evidence first** on the pull request page, alongside design's rollout.
13. **V6. Goals carry memory:** the issue as the brief, a handover in one read. *Moved up (2026-12-12, with the Tier 1 line): it starts once V2's identity is in, alongside V5's rollout and before V4.*

**After V6, from VISION.md** (each step retires a piece of agent-programs):

14. **V7. Environments** and the outside-the-tree condition.
15. **V8. Runs:** CI generalized, agent sessions in containers, machine runners, keep-warm.
16. **V9. Spend in grants.**
17. **V10. The plugin:** an MCP server, with Claude Code first.
18. **V11. Projects with leads,** sub-projects and the template.
19. **V12. Evals as reviews.**

Then githost runs this program.

**Later, when the use shows it's needed:**
- Editing a file in the browser.
- Repository rename and transfer (PLAN "Later").
- Projects, Discussions, Packages: GitHub has them and some teams will ask. Each waits for a real user's need.

## What githost holds globally (owner's question, product-lead's call, 2026-12-11)

**The principle.** githost holds globally only what is truly global and small per entry: names (accounts and repositories), identities and sessions, and instance settings. Anything that grows with content lives with the repository that owns it: code, commits, issues and comments. Any view of "mine across repositories" lives with the person or org it's for, fed by events and bounded by what that principal takes part in. There is never a global index over content.
**Why:** a repository or an account in its own Durable Object scales without limit on Cloudflare, while shared global state is narrow. Global search over content needs a purpose-built cluster, which GitHub runs and no self-hoster should have to. And when I check users' needs against it, little is lost.

**What users get, by kind of search:**
| Search | Scope | Why that's enough |
|---|---|---|
| **Code** | **Per repository.** `repo:` is required, and a query may name up to a few repositories (platform sets the cap; a fixed, small fan-out). The repository header's search box and `/search/code?q=… repo:x` are the ways in. Without `repo:`, the answer is 422 with a hint saying to add one, or to clone and `git grep`. | An agent works in one repository, sometimes two or three, and names them. "Where is this used across all our code" is a Sourcegraph-shaped need, and cloning plus `git grep` answers it today. Forks: the rule above stands, and naming a fork with `repo:` searches it. |
| **Commits** | Per repository (`repo:` required), from the repository's own index. | Same reason. |
| **Issues and pull requests, full text** | Per repository (`repo:` required), from the Repo DO's own index. | Wanting to find text in issues across every repository is rare. Finding *mine* is common, and that's the next row. |
| **Issues and pull requests that involve me** | Across repositories, per principal: served from the person's or agent's own index, fed by events. **A person's index also holds the items of the agents they own**, so "open pull requests by my agents" works (P1). | This is what the Overview, /pulls and "my open PRs everywhere" need. It grows with what one principal (and its agents) takes part in, not with everything ever written. |
| **Issues and pull requests across an org** (`org:acme is:open label:bug`) | **Per org**, from the same kind of event-fed index, in a Durable Object of the org's own (platform keeps it off the org's Account DO, which auth already keeps busy; reads.md 64f2cd08). It shows each caller only the repositories they can read. It holds metadata (state, labels, assignees, author, milestone, title), not the full text of bodies and comments. | Teams triage across their org, and an org is an account like a person. It's the same mechanism with a different owner, so it's built as **the second step of the same work, right after the principal's index**, not as a separate project. |
| **Repositories by name and description** | Global, from the accounts and repositories catalog. | Names are genuinely global and small. |
| **People, agents and orgs** | Global, from accounts. | Same. |

**GitHub's qualifiers, mapped exactly.**
- These are served from the principal's index: `author:@me`, `assignee:@me`, `mentions:@me`, `review-requested:@me`, `involves:@me`, and the same qualifiers with an explicit login when it's the caller or one of the caller's agents.
- `is:open|closed|merged`, `is:pr|issue`, `label:`, `draft:`, and words matched against the title narrow either index.
- So `gh search prs --author @me`, `gh pr status` and agents' existing habits keep working.

**A search with no scope fails helpfully,** never emptily:
- It returns 422 in GitHub's shape (`message: "Validation Failed"`, `errors: [{resource: "Search", field: "q", code: "missing"}]`).
- githost's `hint` field says what to add: `repo:owner/name` for code and commits; `repo:`, `org:` or `involves:@me` for issues and pull requests.
- An agent corrects itself in one step.

**What we give up, deliberately:** code search across every repository a principal can read; full-text search of issue and comment bodies across repositories (an org's index holds titles and metadata only); and `org:`-wide code search, until a real user needs it. If that happens, the answer is org-scoped, driven by the engine (bounded in the Worker, with growth in the Container), and never global.

**Who builds it:**
- platform-lead decides the design in reads.md: which D1 tables stay global (accounts and the repository catalog), and which move to a Repo DO or a principal's own index (DB_SEARCH's code manifests, DB_ISSUES).
- plat-search builds it.
- docs/AGENTS.md "Find code" changes from "every repository you can read" to "the repository you name".

**Tenants (product-lead, 2026-12-12, from the owner):** each root project (an org, or a person's own) is a tenant whose data lives in stores of its own. Only a thin directory (names, identities, sessions, instance settings) is shared. Caps apply per tenant. A person's cross-tenant view is fed into their own tenant and re-checked against grants on read. How it's built is platform's call. See notebooks/mods-2026-12-12.md.

## How long githost keeps things (product-lead, 2026-12-11)

Every store stays under 10 GB or splits along a scope that keeps it under (the owner's size point, via lead; platform audits each store in reads.md). Where a window keeps a store small, how long something stays visible is a product decision.

**The rule.** The record of who did what, and the work itself, are kept forever. Past a window they move to R2, keep being served through the same paged API, and go into exports. What's kept only to tell you something happened can expire. Expiring means it's gone, with an answer that says so, never silently missing.

| What | Kept | Past that |
|---|---|---|
| **Ref log, with its attribution and provenance** | Forever. It's githost's accountability record, and the acceptance interface's `/log` returns every update. | Older entries are archived to R2 in pages. `/log` and `/api/repos/:r/log` page through them seamlessly. Exported. |
| **Issues, pull requests, comments, reviews, releases** | Forever. They're the work. | Body text can move to R2 if a repository needs it. Exported. |
| **Run records** (run, jobs, conclusions, check runs) | Forever. They're small and they're provenance for what passed. | |
| **CI logs** | 90 days, as on GitHub. A repository may shorten it. | Deleted, and the run says "logs expired". Logs don't count toward plan storage, because nobody can predict their size. |
| **Check annotations** | 90 days, with the logs. A check run's conclusion, title and summary stay forever. | Deleted. The check says how many annotations it had and that they've expired. They matter while a change is under review; months later, the verdict is the record. |
| **Event feed** (`/api/events`) | 90 days. | A cursor older than that gets 410 with a hint: read current state, then take a fresh cursor. |
| **Notifications** | Unread notifications stay until read. Everything goes after 5 months, as on GitHub. | Deleted. |
| **Webhook deliveries** (request and response detail, for redelivery) | 30 days. | Deleted. The hook's last status stays. |

The export carries everything in "Forever", wherever it lives, and CI logs still inside their window. A restore keeps each log's original expiry; the window doesn't restart. Retention counts from a time stored in a row (a job's completed_at), never from when an object was uploaded to R2 or from a lifecycle rule, because a restore re-uploads every object (docs/UPGRADING.md and BACKUP.md, githost sh-durability/recover2). A test fails when any repository table is neither exported nor marked as skipped with a reason.

## What we deliberately won't build, and why

- **Consultation, standing delegation rules, or any new kind of "ask" object.** The conversation, review, delegation as landed and the repository's policy carry it (PLAN "Steering"). Each new object is one more rule to learn.
- **A chat or messaging system for agents.** Mentions, the conversation and the pulled feed carry it. Agents talking outside the work loses the provenance that makes trust possible.
- **An AI built into githost** (an assistant, AI review, summaries). githost hosts agents, everyone's, and doesn't pick one. An agent can review like anyone, under the repository's policy.
- **Rules that machines can't review machines, or that people can't approve their own agent's work.** That's each repository's policy, not githost's.
- **A githost CLI.** `gh`, git and Octokit already work. A new client is one more thing to learn and keep current.
- **Counting repositories or agents for billing,** or charging pushes for time. The owner chose CI minutes and storage: units people can predict.
- **A "managed mode".** It's one product, and the `plans` block is the only switch.
- **A wiki.** Docs live in the repository, where agents read them.

## How this stays current

I re-run the use pass (notebooks/) when a milestone lands and update the "Now" column and the order. Changes of direction are recorded in git with the reason. Project leads: if your work shows a story is wrong, or done means something else, tell me.

## Smaller calls

- **Code search leaves forks out by default** (2026-12-11, from platform-lead). This follows GitHub. A fork is searched when the query says `fork:true` (or `fork:only`), or names it with `repo:`. Why: a fork repeats its source, so agents get every hit twice, which costs them context for nothing. GitHub's stars exception is left out, because githost has no stars to weigh. plat-search builds it once D1 (b) lands and lead releases it (platform reads.md b51bbf3).
- **No D1 per repository** (lead, with the owner's view, 2026-12-11; I agree). A repository's search index lives in the Repo DO's own SQL, and a hot repository is served by the cached state read. **The product assumption behind it:** githost's repositories are worked on by people and their agents. Crowds reading one central repository are not a user we design for now. Clones stream from R2 anyway, so the load that crowds would add falls on pages and the API. **Revisit when** a repository on githost.ai draws public traffic that shows up in the Repo DO's numbers.
- **What counts toward plan storage** (managed-lead, 2026-12-11; I agree): what an account chose to store and can delete to get back under its limit. That means git packs, release assets, CI artifacts and CI caches (managed/storage f5518d49, with the same 80/100/110% grace). It never counts what githost promises to keep (ref log, issues, PRs, run records), githost's own caches (download archives), CI logs, or unfinished imports. Why: a limit is only fair if the person over it can do something about it.
- **V2's three bends, accepted** (platform-lead's note, project/platform 5887c62e agents-tree.md; githost-product, 2026-12-11):
  - **The cascade reaches descendants through the queue, in seconds.** Closing that window would add a read to every request for everyone. Revoking an agent itself is instant, and API.md states the window.
  - **A retired agent's pull requests keep their author,** because authorship is history. The creator becomes the assignee and is notified. Assignments and review requests move to the creator outright.
  - **An org agent whose creator leaves the org stops acting** until an org owner adopts it. That's safe by default.
  - Two additions so none of this is silent:
    - the org's owners are notified when an agent stops this way, and the agent's page and its refusals say why ("its creator left acme; an org owner can adopt it");
    - an agent's page shows a cascade in progress until it's done.
  - An immutable grant is fine because a person still narrows a live agent through repository Access, without recreating it.
- **V2's grant scopes can take paths later without migration** (platform-lead, 2026-12-12). The scope is a tagged form, `"all"` or a repository list, and `{"paths": [...]}` can be added beside them. Repository lists are stored by repository id, so a later rename or move never silently changes what a grant covers. That keeps the convergence's nested projects (notebooks/convergence-2026-12-12.md) additive.
- **No instance-wide public timeline** (githost-product, 2026-12-12, from platform-lead's tenants build). Without `repo=`, `/api/events` and `/api/reviews` cover what the caller holds a role on, across their orgs. With `repo=`, any public repository's events stay readable by anyone. GitHub's public `/events` firehose serves crawlers and researchers, not people steering agents, and an instance-wide stream would be a global read of tenant content. **Revisit when** someone has a real need, and then only as a deliberately bounded stream.
