---
state: doing
assignees: [plat-git]
labels: [githost, machine, gate]
---

# Agents' serves share the machine without a cap

The machine is one shared resource: ports, a load of 240–300 on 10 cores, disk. Every agent's gate starts serves on its own, and they collide however careful each one is (the outside battery failed 4 of 30 on 8d2907dd from the machine, not the code). Lead asked for a machine-wide cap on concurrent serves that every agent's gate waits on, kept in the shared cache folder.

Done when, on main: serves started by tests and the gate take a slot from a count kept under the shared cache folder (GITHOST_BIN_CACHE's), with the default number (4 unless measurements say otherwise) and an env var to change it. The owner's `pnpm acceptance:serve` never waits. A suite needing a second serve can't deadlock. A dead holder's slot frees by heartbeat or age. Waiting doesn't count against timeouts and says so in the log. The other leads are told once it lands.

## Notes

- 2026-12-13, platform-lead: filed from lead's message; assigned to plat-git ahead of its other work.
