---
state: todo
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
