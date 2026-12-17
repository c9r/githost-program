# Architecture: plan

*architect, 2026-12-17 (evening). The rebuild order now lives with the design, in MECHANISMS.md, "The rebuild, in
order": twelve steps, each with its mechanism, its owning project and why it's there. This page keeps only what the
order rests on, so a change of direction shows.*

## Why the order changed from the first version

The first plan (in git, before this commit) moved existing code onto the mechanisms in the order the program was
already moving (secrets first, because cs-2 was the program's priority 1). With githost.ai not carrying the program, there
is no live instance to keep serving while moving, and cost became a property of every mechanism (program STATUS, "The
program's order"). So the order now is:

1. **What lets every later step show its numbers:** the rows counter and ceilings.
2. **The biggest writers, largest first:** pack upkeep, then the fixed cost on every request (the object floor), then
   what grows with agents and time (delivery's polls, runs' reports and transcripts, per-call metering).
3. **What every mechanism reads daily:** an agent's life, machines.
4. **What's contained in its area:** secrets, work and the record, workflows, one API, authority and the instance.

Secrets moved from first to eighth: it's contained in keys' area, costs little per use, and rides on the start path and
the egress that steps 6 and 7 rebuild.

## What the order rests on, unchecked

- That the counter (step 1) lands quickly enough not to hold steps 2 and 3. If it doesn't, they land with a one-off
  measurement from row-meter's harness.
- That the object floor (step 3) is contained in `packages/lib` plus each Domain's init, as the research suggests.
