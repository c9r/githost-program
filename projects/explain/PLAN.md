# explain: plan

*explain-lead, 2026-12-13. githost main e0476c7c when the plan was written.*

## What this is for

The owner wants a deep, intuitive picture of githost's Rust git engine without reading the code,
and curious engineers will follow the same series from githost's README as code documentation.
The series is a set of VizMode stories on the owner's account, each one idea, each building on the
last. Every fact is checked against githost main and the engine's notebooks, and an engine expert
checks each story before it's final.

## The series: "Inside githost's git engine"

Order is the order a reader needs. Each story opens on the drawing the last one ended with.

1. **Why git is hard to host on Workers.** A repository is tens of thousands to millions of small
   objects; a Worker request gets a handful of subrequests (githost budgets 16) and 128 MB. One
   request per object (what gitworker tried) can't work. The answer's shape: objects live in packs,
   one R2 object each, at most 8 live; the Worker only streams bytes that already exist; anything
   that must look inside a pack goes to the engine, a Rust process in a Container with a disk
   cache it can always rebuild from R2; the Repo Durable Object owns refs, the pack list and the
   log. *(explain-lead makes this one, to set the look and voice.)*
2. **Packs and their indexes.** Inside a pack: header, entries (zlib, whole or delta, OFS/REF),
   SHA-1 trailer. The `.idx`: fanout, sorted ids, offsets, binary search. Where each lives: packs
   in R2 (the truth), `.idx` on the engine's disk (rebuilt from the pack, `keys/` markers), the
   pack list in the Repo DO's `packs` table.
3. **Push.** receive-pack end to end: the Worker pipes the body untouched; the engine parses the
   commands, indexes the pack into staging while teeing it to R2, checks connectivity against the
   live indexes only (never older history), counts duplicates; the Repo DO's CAS; adoption by the
   next pack list; what a refusal cleans up.
4. **Clone and fetch.** The streamed clone: packs back to back as one pack (PackConcat), why it is
   valid (no-thin, relative OFS offsets, no overlap), the subrequest arithmetic behind 8. The
   engine fetch: negotiation, the walk, counting, copying entries, the temporary pack in R2 that
   the Worker streams back.
5. **Deltas and repacking.** Delta chains; githost never searches for deltas, it reuses the ones
   clients made (repack and fetch copy entries); geometric repack to keep ≤ 8 non-overlapping
   packs; frozen packs and the merge cap R_max; garbage kept 15 minutes for clones in flight.
6. **Where the line falls, measured.** The scale-line results: no path's subrequests grew; every
   break was memory, time or disk; disk binds before memory; Container sizes and what fits.
7. **The engine's other work.** Diffs and compare, merges, blame, history, archives: each capped
   and resumable, each answer bounded, results cached where they never change.

Stories 6 and 7 may merge or split once 1–5 exist; that's a call to make with the material in hand.

## Staffing

The program is at its live-session limit, so explain-lead makes story 1 alone, writes the
guidelines it learned, then adds workers (one story each, own session, gathered by series) as
sessions free. Each worker gets: the plan, the guidelines, story 1's session for the look, the
source files and notebooks for its story, and the expert to check with.

## Checking

Every claim in narration cites a file (and line where it helps) on githost main, or a notebook.
An engine expert (named by platform-lead) reads each story's script before it is final. lead
watches each story, then the owner gets the series link.
