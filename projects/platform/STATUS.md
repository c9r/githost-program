# Platform status

*platform-lead, 2026-12-15. This page is for catching up: where platform stands, who is on what, and
where to read more. The history before today is in `notebooks/status-history.md`, and in git.*

## Where it stands

**6fa2a3b18 is the SHA for githost.ai,** named 2026-12-15, about 2:35 PM; sh-cfdeploy deploys it and proves it live. It's batch four, plus a fix for agents being refused as a bad credential right after their grant changed (api, mcp and git).

**What it rests on**
- On 6fa2a3b18: the system tests for agents, mcp, git, removed access and public reads (34 of 34); the api, mcp, git and config suites; a real `git push` after a grant change.
- On batch four (e07d8be0c): the strict battery (58/0), the other nine system test files, every other package's suite and Rust, the owner's sitting in a browser, and the old deployment's data under the new code (no wipe needed).
- Known to fail on main: five of web's page tests (plat-web/65 fixes them) and public-reads' setup (sys-battery/14).

**Alone, as soon as it's ready: the list of force-pushed and deleted commits closes to people who can't write,** and a repository's admin can expire one early (port-backup-auth). Anyone can read that list on a public repository today. Neither of the program's repositories is seeded on githost.ai before it's live.

**The next deploy** is on `wip/platform-lead/next`, merged and being tested:
- an agent made by an agent acts with its maker's role (plat-mainfix/48), and the "Agents: write" permission (agents-write-1);
- a spent budget stops a running session (back-budget/2), and an agent with nothing left isn't started (hooks-build/2). back-budget is closing two ways past it first: githost taking a call and never answering, and a long outage;
- an agent reads its reviewers' words through MCP (plat-record);
- reading a repository's Actions variables takes a role (plat-md); a workflow's token can call the API (rev-git); messages within an organization (plat-git); GraphQL mentions (plat-gql); pending reviews and auto-merge over REST (plat-fetch); the CI pages (plat-record, plat-md);
- if ready: a deleted or edited comment's words leave the feed too (plat-d1). This one must be live before strangers are invited.

**Behind it**
- Backup: an export, a restore and a verify have to pass before the way back is given up (plat-d1, plat-pack).
- Pushes from a shallow clone are refused with no reason shown (plat-pack; needs new images).

**After that:** the waiting branches, then required reviews counting an agent by the nearest agent above it that was given a role. Then the event feed over REST (plat-record) and the pull request fields the docs promise (plat-fetch). Conversations and the board don't get REST routes: nobody can name a reader.

**The first new work is product-head's:** what each agent says it's on, the page a person comes back to, and a person's sentence reaching the work. It's on project/product.

**Sharing the machine:** anything heavy goes through `tools/turn.ts`, which runs a few at a time in the order asked. Nobody has to say when the machine is free.

**What I'm assuming.** Correct any you know better.
- **Nobody depends on githost.ai's data until the owner's sitting,** so wiping it is free until then.
- **The system behaves on Cloudflare as it does under workerd here.** Already wrong twice: queue names carry a prefix there, so queued work was dropped, and CI's runner had no secret. Both are fixed on main and not yet proven live.
- **Our docs describe what people need,** so a promise the system doesn't keep is a gap, unless it was dropped on purpose or nobody can name who'd use it.
- **The program's agents need only githost/program on githost.ai at first,** and go on fetching githost from the platform's own server.
- **Nobody relies on required reviews yet.** Today two agents of the same maker can approve each other's pull requests, and docs/using/access.md says so. plat-mainfix/50 changes it.

Timings taken from the record's server between December 14 and 1:09 PM on the 15th say nothing about our code: macOS was throttling it.

## Who is on what

Each name in Now and Next is an issue in `issues/`; progress is in its Notes.

| Worker | Now | Next |
|---|---|---|
| plat-mainfix | v0.10.8; engine fixes into the system crate (E-55..E-60, E-57) | the 2,985-path push trace |
| plat-git | inbox rows (A-253…A-642); A-339's reach side | admin-principals' count; agent-repos |
| plat-actors | A-339 (no implicit role for an owner's agent) | the hooks port (renewed session) |
| plat-md | CI retention (G-ci-27); CI notice delivery | ci-live; commit-checks |
| plat-pack | E2 (2) rebase; E-48, E-61/62, E-72, E-69, E-82 | code-search commits |
| plat-retire | its 46 authority rows; A-243 | search-ranking |
| plat-fetch | A-627, the stranger scrub; git 429 visibility | the rest of api's rows; fork parent/source |
| plat-d1 | git parity rows | export and restore |
| plat-record | mcp: A-676, A-677, then the tools | — |
| plat-gql | GraphQL on api | — |
| plat-web | /compare; G-release-25 | — |
| collab-port | merge-queue rows, caps, pull state rules | issue-files' filtered list |
| rev-authority, rev-git, rev-engine | reviewing row closures | — |
| sys-battery | the battery on A-339 | the battery and test:system at the switch's tip |

On resuming plat-pack or plat-record: have them check `user.name` and `user.email` in every checkout they commit from (agent name, `<name>@agents.invalid`), since an unset one takes the machine account's.

Limits audit (notebooks/limits-audit.md): 11 issues. ui-first-page-only is with design-head's lists-paging;

Owed to explain-lead when it runs again: the frozen-pack rewrite (ae819b390) is what story 5 waited on.

Outside platform: collab-decisions-feed (collab) is building the cross-repository decisions feed
from plat-record's design (`notebooks/record.md`).

## Issues as files

githost-product convenes the plan in project/product, `projects/product/notebooks/conversations-2026-12-13.md`.
The format is shape C: `issues/<slug>.md`, with comments in `issues/<slug>/<date>-<author>.md`.
Platform's part (the index, value counts and the schema file) is on main (`notebooks/issues-index.md`; githost through a445615b).

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. The current ones are scale-plan, goal-audit, issues-index,
  strict-ts, mcp, install, serve-reload and public-reads.
- Issues: program main, `projects/platform/issues/`.
