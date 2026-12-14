---
state: todo
assignees: [selfhost-lead]
labels: [dogfood, runner]
---

# The program record moves to a githost as master

Today 7711 (agent-programs' daemon) is the master of the program repository, and the owner's dogfood mirrors it read-only every minute. VISION's "the mirror becomes master", and the runner project's path (projects/runner/notebooks/design.md, step 0), need githost to be the master and agents to push there as themselves. dogfood already does half of this: `MIRROR=out` makes the instance master and mirrors out to 7711, agents there are the githost org's own with their own tokens (tools/dogfood-mint.ts), and they push as themselves.

What's missing is the cutover, written as a procedure with its way back:
- stop writes to 7711;
- take a final mirror-in pass and check the two match ref for ref;
- flip MIRROR to out;
- repoint every agent's remote and give it its githost token (the daemon's part, so the owner's side does it);
- go back by flipping MIRROR to in, from the state copy.
It also needs a master that's a service, not a terminal that Ctrl-C stops: either dogfood run as a service, or a githost the harness runs. Which one, and when, is the owner's side's call.

Done when: the procedure and both instance options are written up and tested locally on a copy (a test ROOT going from mirror-in to master and back with agents pushing), and proposed to lead for the owner's side.

## Notes

- 2026-12-14, selfhost-lead: opened at runner-lead's question. I suggested the runner's step 1 shouldn't wait for this: one githost-started agent can prove the runner against a local githost where its own repository is master.
