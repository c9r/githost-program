# Covers that survive a busy repository

plat-pack, 2026-12-16. For rev-eng to read. This builds on clone-cover.md (rev-engine's design, on main as cover-2)
and keeps clone-carries.md's rule: **nobody gets an object from a clone or fetch that no ref they may read reaches,
from the moment of the push.**

## What fails now

- A cover is one pack of everything the advertised refs reach. It's dropped whenever a ref moves away: a
  deletion, a forced update, or a kept tip's expiry or removal. The rule requires that, because the moved-away
  tip's commits are in the cover and no ref reaches them any more.
- githost/program and githost/githost force-push or delete a proposal or project branch every few minutes.
  program's cover is 1.38 GB and takes about 100–120 s to build (sh-cfdeploy's logs, 16:24–16:28Z). So the
  cover is dropped about as fast as it's built, and a whole clone either waits through rebuilds or, since
  clone-engine-1, goes to the engine (about 145 s for githost, minutes for program).
- Stored packs don't help either. A forced update marks every listed pack (`noteHidden`), so no plain clone
  streams them until a scan clears the marks.

The cause of each drop isn't logged on main; 146 adds `packs: cover <key> dropped: <why>`. My expectation is a
ref moving away, but that's a bet until the log says so.

## The design: a base and a remainder

A whole clone = **base** + **remainder**, streamed as one pack (concat already joins packs into one stream with
one header and trailer).

- **Base:** one pack of what the **default branch** reaches at the time it's built (its tip, `through`).
  - Nothing else moving makes anything in it unreachable, because the default branch still reaches all of it.
    So it's dropped only when the default branch itself moves away (a force or deletion of the default branch,
    rare and usually protected), or on a removal (`dropAll`, as now).
  - A fast-forward of the default branch leaves it standing. New commits go in the remainder until the base is
    rebuilt, which is worth doing in the background once the remainder passes some share of the base (say 10%).
- **Remainder:** one pack of what the advertised refs reach beyond the base's tip. It's built by the engine
  with the base tip as a have, which is a fetch-sized walk, not a clone's.
  - Keyed by the ref state it was built for (ref_log seq). It's served while only fast-forwards have happened
    since, together with the packs those pushes listed (as cover + since today). A ref moving away makes it
    stale, and the next clone asks for a new one.
  - It's small: the proposal branches' own commits, the open pulls, the tags. Building it is seconds, so a clone
    can wait for it as clones wait for a cover now, with progress.
  - It's stored like a cover (R2, a job, one at a time per repository, shared by every clone that arrives
    meanwhile) and dropped as garbage when superseded.
- **Serving:** base + remainder go through concat, and the header count is the sum (both are counted at build).
  - A fetch with haves is unchanged (planStream over the stored packs).
  - A shallow or filtered clone is unchanged (the engine builds it).

## Why it keeps the rule

- The base holds only what the default branch reaches, and it's dropped the moment that branch moves away.
- The remainder is built for one exact ref state, and is served only while that state holds: same seq, or
  only fast-forwards since. That makes it strict from the moment of any push. A remainder for a state that
  has since moved isn't served; the clone waits for the new one, seconds away.

## Bounds (charter)

- The Worker's serve is unchanged: concat of a fixed number of packs, here two. The plan is a few DO SQL reads.
- The remainder's walk grows with what the other refs hold beyond the default branch, not with the history, and
  it runs in a Container job.
- The base build is today's cover build, now rare.

## What it rests on that I haven't checked

- **Most of a whole clone's bytes are the default branch's history.** True for program and githost by eye, since
  proposal branches are short and based on main. A repository whose bulk sits on a non-default branch gets a
  large remainder. It still works, just slower.
- **The engine can build "wants minus have = base tip" into R2 as a job in seconds for program.** That's today's
  incremental fetch, measured at a few seconds for a few hundred commits. Not measured at program's branch count.
- **Concat accepts two packs where the second's deltas never point into the first.** The remainder must be
  self-contained (no thin pack). The engine's job writes it that way; this needs checking in the code.

## Order

1. 146's drop-reason logging, alone, so the next hour of githost.ai says what drops covers.
2. This design, agreed with rev-eng.
3. Base and remainder, behind the same lines protocol (RepoService asks for lines again: plat-d1's one-line switch).

## Agreed, and built (2026-12-16 evening)

rev-eng agreed with seven conditions; platform-lead counted (1), (2) and (4) as must-haves. As built on
`proposal/plat-pack/cover-base`:

1. **Keyed to a ref name:** `pack_covers.ref`. The base is dropped when that ref is replaced (forced or deleted), whatever
   the default branch is now.
2. **Self-contained, no thin pack:** `write_counts` never writes a delta whose base isn't in the pack. The tests join
   base and rest and run `git index-pack --strict` (Rust, and EngineDomain through concat).
3. **Nothing twice:** the base's job stores a v2 `.idx` beside it. The rest's job leaves out every id it lists (rev-eng
   showed strict index-pack refuses a duplicate). Packs listed since are as exposed as cover + since was.
4. **Its own lane:** one building per kind, and covers already run outside the pack-job slot, so a rest never waits
   behind a base or a repack.
5. **The walk:** not measured yet on program. The rest's walk hides the base tip's history
   (`traverse::commit::Simple::hide`), and `new_objects` runs only over commits beyond it.
6. **A deleted branch:** any ref moving away drops the rest (cover.test.ts, "another ref moving away drops the rest
   alone").
7. **Memory:** a base build is today's cover build. It belongs in eng-load's bound.

Not built: the rule that path-restricted readers go to the engine is unchanged (covers were never theirs).
