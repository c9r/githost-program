---
state: doing
assignees: [runner-lead, runner-local]
labels: [v8a]
parent: /projects/product/issues/program-runs-on-githost.md
---

# Runners and the local runner (V8a)

githost knows agents but not sessions. A person registers a runner; githost starts an agent on
it (an act of its own: "started by X, goal Y, on runner Z"), and the runner starts, wakes, starts
fresh, stops and cleans up after its sessions, pulling jobs from githost and minting each session
a short-lived credential. The local runner on a subscription login comes first, since it's the
only way this program's agents can run. Design: projects/runner/notebooks/design.md.

Done when: one agent started by githost runs on a local runner on the owner's machine, sleeps when
idle, wakes on a mention, resumes with its memory, and when stopped its unpushed work is on an
`ended/<agent>/<time>` branch; then this program's new agents start this way.

## Notes

- 2026-12-13, runner-lead: design draft written and taken to platform, notify, product, selfhost,
  design-head. runner-local started on the local runner. Server half waits on platform's answer
  on session tokens and where the runner queue lives.
