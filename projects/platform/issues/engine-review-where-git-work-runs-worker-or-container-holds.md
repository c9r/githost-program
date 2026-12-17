---
state: todo
---
# Engine review: where git work runs, Worker or Container, holds the charter's limits as repositories grow

The charter's central design decision is where git work runs: what streams from a Worker, what must be built in a Container, and how that line moves as repositories grow. Every change to the engine, packs, clones, covers and the Repo's pack plans is read before it lands. The read checks memory, subrequests and the Container/Worker split, and findings go to their owners with file:line and a concrete failure. Outcomes are recorded in projects/platform/notebooks/review/engine.md and the design notes it names (clone-cover.md, clone-carries.md).

Holds while: nothing in that area lands on main unread, the notebook says where the line stands now, and "Where it stops because the first pass did" is current.

Supervisor: platform-lead.
