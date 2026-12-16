---
state: todo
rank: 3.5
---
# The engine's container survives load: concurrent fills and index reads are bounded, and its memory is visible

sh-sysdog's break-it on try (projects/selfhost/notebooks/break-it.md on project/selfhost, item 4): 40 agents pushing and fetching one repository OOM-killed the engine container (exit 137). It had about 40 concurrent uncached index reads and fills and a repack of 73 packs, and every pack in flight on that instance failed with it.

Holds when: the same load (break-it's run, or a test that reproduces it) leaves the engine container alive; concurrent fills and index reads are bounded per engine instance (and per repository where that's what matters), with clients waiting, not failing; the engine logs its memory with each fill; and the bound and why it's set where it is are written in the engine's design notes.

Supervisor: platform-lead. Reviewer: rev-eng.
