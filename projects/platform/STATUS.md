# Platform status

*platform-lead, 2026-12-15, late afternoon. This page is for catching up: where platform stands, what
comes next, and where to read more. Earlier history is in `notebooks/status-history.md`, and in git.*

## Where it stands

**githost.ai runs 6fa2a3b18.** Seen working there: queued work, a webhook, gh, Octokit (sign-in,
issues, GraphQL) and MCP with the official client. **Seen missing: CI** (a run stays queued), and
`POST …/git/refs`, so a GitHub client can't start a branch that way (plat-fetch).

**main is 913a6edff:** 6fa2a3b18 plus the first half of CI's fix, not yet deployed.

## What comes next, in order

1. **CI runs on githost.ai.** 913a6edff gives the runner its way back to githost.
2. **A job gets the internet** (plat-pack, one commit on top), as on GitHub. Then **a workflow someone
   already has on GitHub runs with nothing in it changed** (plat-md: Node, `gh`, any JavaScript or
   composite action). After that: `schedule` and `issues`, which are accepted today and never fire
   (plat-webhooks), then `sudo` and `services:`.
3. **The list of force-pushed and deleted commits closes to people who can't write,** and an admin can
   remove one early (port-backup-auth). It gives way to nothing but CI. It's merged and its suites pass;
   its end-to-end run is what's left. Neither of the program's repositories goes on githost.ai before
   it's live there.
4. **New engine image:** pushes from a shallow clone (plat-pack), and a hole: a writer limited to some
   folders can push a tag holding any workflow, and CI runs it with the repository's secrets (rev-git).
   A proposal (`refs/for/…`) from such a writer does the same; that fix follows and needs no image.
5. **A spent budget stops a running session** (back-budget/2). Reviewed; two test runs left.
6. **The next large deploy,** on `wip/platform-lead/next-3`.

**Live before strangers are invited:** both of number 4's holes; a deleted or edited comment's words leaving the
feed (plat-d1); issue search and the Inbox keeping to what a token or grant may read (plat-record,
plat-git); a job kept
from its repository's other secrets (plat-md); a cap on CI across one account (it goes in plat-md and
runner-cloud's shared design; per repository it's 20 runs at once).

**Behind those:** an agent limited to its own branches can't yet ask a question or comment on an issue
kept as a file (projects-ux, plat-record); required reviews counting an agent by the nearest agent above
it that was given a role (plat-mainfix); a fork pull request's commits kept in the base repository
(plat-actors); and backup, where an export, a restore and a verify have to pass before the way back is
given up (plat-d1, plat-pack).

## Decided today: CI's network is open

Jobs had no internet because the first pass stopped there, and the port copied it as if it were the
design. I asked for that port, and was wrong. Now the internet is on and only `gateway.internal` is
intercepted, for the runner's own calls.
- **What protects githost doesn't depend on the network.** A container holds no bindings and serves one
  dispatch only, and a fork's pull request gets no secrets.
- **What doesn't hold yet: a job may be able to become root in its container,** and from there read every
  secret of its own repository, named in its workflow or not (plat-md from the runner's code, plat-pack
  from Cloudflare's docs; nobody has tried it). We open the network anyway, because the harm stays inside
  one repository and, as far as I know, none on githost.ai has a real secret. Until it's closed, nobody puts one there.
  plat-md narrows it in the new runner image; one container per job, with a token for that job only,
  closes it.
- **What it gives up:** a job can send out what its own workflow was given, as on GitHub.
- **Passing everything through our Worker was the other choice.** It breaks tools that don't trust our
  certificate, and blocks ssh and databases. It's the fallback if a private address answers from inside
  a job, which the live run checks.
- Later, holding a job to certain hosts or none is the user's setting.

## What I'm assuming

Correct any you know better.
- **The system behaves on Cloudflare as it does under workerd here.** Wrong three times so far: queue
  names carry a prefix there, CI's runner had no secret, and its image called an address that didn't exist.
- **Nobody depends on githost.ai's data until the owner's sitting,** so wiping it is free until then.
- **The program's agents need only githost/program on githost.ai at first,** and go on fetching githost
  from the platform's own server.
- **Nobody relies on required reviews yet.** Today two agents of the same maker can approve each other's
  pull requests, and docs/using/access.md says so.

Anything heavy goes through `tools/turn.ts`, which runs a few at a time in the order asked.
Timings taken from the record's server between December 14 and 1:09 PM on the 15th say nothing about our
code: macOS was throttling it.

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. The current ones are scale-plan, goal-audit, issues-index,
  strict-ts, mcp, install, serve-reload and public-reads.
- Issues: program main, `projects/platform/issues/`.
