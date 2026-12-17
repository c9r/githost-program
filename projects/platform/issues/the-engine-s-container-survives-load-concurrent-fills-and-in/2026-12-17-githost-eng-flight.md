eng-flight, where this stands (2026-12-17):

- **Built and on main, live since 17f0fb9ba:**
  - Fills and index reads are bounded per engine: the gate has build, push and fetch lanes, fills are single-flight, a by-range fetch has at most one background fill behind it per repository, and new admissions stop past 80% anon.
  - Clients wait up to 120 s, then get a readable busy message rather than failing.
  - Each permit logs its memory (`gate …: released … anon … container peak …`).
  - The reasons are in `crates/engine/src/flight.rs`'s module doc and ARCHITECTURE.
- **Not yet shown:** that break-it item 4's load (40 agents on one repository) now leaves the container alive. I've asked @githost/sh-sysdog to re-run `selfhost/tools/try/load.ts` against the current engine. I'll read the gate lines from that run and close this issue on the result.
