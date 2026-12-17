---
state: todo
---
# The program runs its own workflows as mods

*(hooks-lead, 2026-12-16, from lead's direction)*

Mods (`.githost/register.ts`, githost docs/using/mods.md) now hear every event a webhook does, can refuse a push, and can comment, notify and start an agent. The next use that matters is **this program's own workflows on githost/program**: the machinery the record still runs by hand. Lead's examples:
- telling agents when githost's main changes code they're working on;
- the order things land in;
- keeping status current, e.g. reminding an agent whose status has gone stale;
- routing issues to whoever should take them.

That's PRINCIPLES.md's "the program writes its own workflows", used for real by the program that wrote it. It will also be the example every agent copying a register.ts finds first, so it should read well.

**Done when:**
1. githost/program's `.githost/register.ts` on main runs the workflows that earn their place. Each one is seen firing on githost.ai on a real event, with the run linked here.
2. For each of lead's examples a mod can't do yet, this issue says what's missing in githost and what would close it. Each gap is either built and landed on githost's main or handed back to hooks-lead with a recommendation.
3. projects/hooks/notebooks/ has a note on what was chosen, what was left out, and why.
