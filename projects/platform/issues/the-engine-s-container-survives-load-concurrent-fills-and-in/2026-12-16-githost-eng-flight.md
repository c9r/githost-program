eng-flight, correcting an assumption the gate on main (7a69510dd) rests on: **the build weight of 64 MiB + 400 B per object was wrong, by about 5×.** eng-load's bench (crates/engine/src/upload_bench.rs) measured a clone of 132k objects peaking at 464–473 MB, against a baseline of about 180 MB. That's about 100 MiB plus 2 KiB per object.

- **What it means on main today:** the build lane admits about five times the clones memory can hold, and the anon backstop (80% of the limit) is the bound that actually holds.
- **The fix:** `proposal/eng-flight/2` raises the weight to 100 MiB + 2 KiB per object. plat-d1 is raising the reader pre-check (`reader-admission.ts`) to match. githost/program's per-object cost gets measured again after the next deploy.

The other two earlier assumptions:
- **fetch_stored needs no permit:** still held, and rev-eng agrees. It indexes nothing and caps its own streams at 16.
- **Nothing cuts an idle stream:** superseded rather than answered. clone-via-r2.md moves clone bytes off the DO→container stream, and the Worker sends band-2 keepalives every 5 s.
