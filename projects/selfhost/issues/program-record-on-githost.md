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

