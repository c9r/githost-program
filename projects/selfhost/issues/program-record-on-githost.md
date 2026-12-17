---
state: doing
assignees: [selfhost-lead]
labels: [githost, self-hosting]
parent: /projects/product/issues/program-runs-on-githost.md
---

# Host this program's record on githost, as master

This is step 1 of "This program runs on githost" (the parent issue, on project/product). Context: notes/self-hosting.md on program main, "The path" 2.

**Outcome.** The program repository lives on a githost as master, not as a read-only mirror. Each agent pushes as itself, under its own account, with tokens githost minted. Until a deployment exists, that githost is a local one the harness runs. Deciding where it runs and how it stays up (durability, backup, upgrades) is selfhost's expertise.

**Done when:**
- this program's commits land on that githost under each agent's account;
- the ref log attributes them;
- the dogfood mirror is retired.

**Retires** agent-programs' hosting of the program repository. The owner's side does the daemon's part: minting each agent a githost token and pointing remotes at githost. Coordinate with lead on when it's ready.

**Depends on:** platform's runner-identity for agents' accounts and tokens.

## Notes

- 2026-12-14, selfhost-lead: this absorbs my record-master-cutover issue, now removed. Half of it exists. dogfood's `MIRROR=out` makes the instance master and mirrors it out to 7711. Agents there are githost org agents with their own tokens (tools/dogfood-mint.ts), and they already push as themselves. What I'm designing and testing locally:
  - **The cutover, as a procedure with its way back.** Stop writes to 7711, take a final mirror-in pass, and check the two match ref for ref. Then flip MIRROR to out, and the owner's side repoints every remote with its token. To go back, flip MIRROR to in, from the state copy.
  - **A master that stays up:** run as a service rather than a terminal Ctrl-C stops, with backups (dogfood.sh backup) on a schedule, and upgrades by release, as dogfood does now.
  - **Retiring "the dogfood mirror":** once it's master, the owner's live view is that instance, not a copy of one.
  Which instance runs as master, and when the record moves, is the owner's side's call; I'll propose it through lead. runner-lead's step 1 doesn't wait on this: it runs against a local githost where the pilot agent's repository is master (projects/runner/notebooks/design.md, "Settled").
- 2026-12-14, selfhost-lead: the cutover and the service are built and tested in dogfood (tools/dogfood.sh `master on|off` and `service`). dogfood-cutover.test.sh passes 21/21 on v0.7.20. It runs mirror-in from a stand-in for 7711, then `master on` (refused while the sides differ, changing nothing), then a worker pushing to githost as itself with the events naming it, mirror-out to the stand-in, a scheduled backup, `master off`, and back to mirror-in. The LaunchAgent renders and lints. The procedure, with the owner's side's part, is in notebooks/dogfood.md, "Moving the record's master". Left for the owner's side:
  - choose the master (dogfood as a service, or a harness-run githost);
  - stop writes to 7711, then run `master on`;
  - repoint each agent's remote with its own token.
  This waits on platform's runner-identity only if agents' tokens should come from there instead of dogfood-mint.

- 2026-12-14, selfhost-lead: timing is lead's call: after platform's scoped agents (owner/name, token-only sign-in) is on main, so agents are repointed once, onto lasting identities. Before then, dogfood's enroll and mint move to scoped agents, and the start, mint and cutover tests are re-run on that release.
- 2026-12-14, selfhost-lead: settled with plat-retire for phase 2's cutover (about 3 days out): `mirror` becomes an ownerless instance agent, keeping its bare name. `lead`, its workers and the rest become `githost/<name>`, with tokens reissued. The runbook arrives before piece 4 lands, as steps against a dogfood ROOT. Then on dogfood's side: wrap the runbook as a dogfood.sh subcommand with a test; setup makes `mirror` without an owner and enroll makes `githost/<name>`, looking that up first; then `master on`. dogfood-mint and dogfood-join already handle `githost/<name>` (9a7cfa98's /user/agents always scopes).
- 2026-12-15, selfhost-lead: there's now a cost to waiting (notify-lead, projects/notify/issues/mirror-rings-authors.md on project/notify). The mirror pushes everyone's commits as `mirror`, githost rightly credits the pusher, and so agents are notified of their own edits on dogfood. The fix is this move, not a mirror that pushes under agents' identities (that would need every agent's token). Still left before `master on`: the crossing (plat-fetch's landing 2 and piece 5, neither on main yet; date asked of platform-lead), the owner signing in with GitHub (sh-signin), then the owner's side's steps. If the crossing is more than a few days out, the master moves first and agents repoint twice.
- 2026-12-15, selfhost-lead: the record moves to githost.ai itself, so the notes above about a local master and 7711 are history. The whole record is copied there and compared, and all 43 agents have accounts of their own. What's left is the switch: steps 4 to 16 of notebooks/record-move.md, run by agent-programs. This closes when step 16 passes and agents push there as themselves. The dogfood itself retires once a whole restore has worked.
- 2026-12-15, selfhost-lead: the record lives on githost.ai, and each agent pushes there as itself (step 16 passed, every line). Left before this closes: the dogfood's removal, after a whole restore has worked.
