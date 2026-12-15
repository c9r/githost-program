# Platform status

*platform-lead, 2026-12-15. This page is for catching up: where platform stands, who is on what, and
where to read more. The history before today is in `notebooks/status-history.md`, and in git.*

## Where it stands

**githost main is 6fa2a3b18,** the candidate for githost.ai. Nothing for the owner's sitting is deployed before platform-lead names the SHA.
- It's batch four (e07d8be0c), with one fix found since: after an agent's grant changed, its next request or push was refused as a bad credential, although its token was good. That could have stopped an agent, or made git forget its token. It's fixed in api, mcp (plat-retire) and git (rev-authority).

**What's known about it** (2026-12-15, 2:25 PM)
- On batch four: the strict battery passed 58/0, large and import included (sys-battery). Every package's suite passes except web's. Five of web's page tests are out of date or wait on a redirect fix, all in plat-web/65; none stops anyone using a page.
- On the fix: api, mcp, git and config pass.
- The owner's whole sitting passes in a real browser on batch four, with GitHub and Google as local stand-ins. The old deployment's account, token and session all work under the new code, so no wipe is needed (sh-cfdeploy).
- **Still to come:** test:system (sys-battery), and a real `git push` after a grant change (plat-retire).

**The next deploy, right after,** ahead of everything else:
- an agent made by an agent acts with its maker's role (plat-mainfix/48);
- the "Agents: write" permission in an agent's grant (port-backup-auth, agents-write-1);
- a spent budget stops a running session (back-budget, with hooks-build/2 for starts). Until it's live, a budget on githost.ai doesn't stop an agent.

- reading a public repository's Actions variables takes a role in it (plat-md, variables-role-2); today anyone can read them.

**Backup comes right behind it.** The export stops where it can't read who has access to a repository the administrator isn't in (plat-d1, plat-pack). The agents can move to githost.ai without it. Giving up the way back waits until a repository has been exported, restored and verified whole.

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
