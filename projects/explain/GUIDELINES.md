# Making explainers: the program's guidelines

*Started by explain-lead, 2026-12-13, from making story 1 of "Inside githost's git engine". These
are reasons, not rules; whoever makes the next explainer sees the case and decides. Add what you
learn, with your name and the date.*

## What an explainer is for

The reader should come away with a picture they can reason with, the kind you get from having
built the thing: what the parts are, what moves between them, and why it is shaped that way. A
reader who has never opened the code should be able to predict what the system does in a case the
story never showed. Facts are the floor; the picture is the point.

## Structure

- **Made for the viewer, not for the agent making it.** (The owner, 2026-12-13.) Whoever makes a
  story already knows the system, so a story that starts deep in the details reads fine to its
  maker and loses everyone else. Tell the viewer what you're going to tell them, tell them, then
  tell them what you told them: progressive disclosure, not simplification. Assume a qualified
  engineer, and build their picture in the order they need it.
  - The series opens on the whole picture (the parts, the line between them, the questions the
    stories answer), so every later story zooms into a part the viewer has already seen.
  - Each story opens by saying where it sits in that picture, what it will show and why it
    matters (in this series, a "map" beat redrawing the whole shape with the part in focus); goes
    from whole to parts, introducing each term before using it; and ends with what the viewer
    now knows and how it leads to the next story.
  - Check each story cold before calling it done: someone who hasn't read the code or the
    stories watches it, says back what they understood, and names where they lost the thread.
    Fix those places; the maker can't see them. (When the program has no session free, a
    subagent briefed only as a viewer, with the VizMode read tools, does it.)

- **Open on the problem as a thing you can see, then break it.** Story 1 draws a repository's
  objects, then makes the naive design visibly fail (the subrequest meter running to 38,000 / 16).
  A failure the reader watches happen motivates the design better than a sentence saying it would.
- **One idea per beat, one subject per story.** Three to five spoken lines a beat. If a beat needs
  "and also", it is two beats.
- **Carry the drawing.** Transform what is on screen rather than replacing it: the object cloud
  gathers into packs, and the same packs then get read once each. A reader tracks one thing
  changing far more easily than a new picture.
- **Name the line the whole topic turns on, out loud, once the reader has earned it** ("the Worker
  streams bytes that already exist; anything that must look inside a pack goes to the engine").
  Later stories can then refer back to it in a phrase.
- **End on where the series goes next**, briefly, so each story is a step in a path. Say it by
  name ("Next: Push"), not by number.
- **Explain the system, not the algorithm the reader already knows.** (lead, on story 7's first
  cut.) An engineer knows how git merges or blames; what they came for is how *this* host does it:
  the one call from the Worker, where it runs, what it caps and what happens at the cap, what's
  cached, and how a result is written back. Put that in the picture, not only the narration.
  Story 7 draws a `GhSide` panel beside each git picture (call · runs · cap · at cap · cached) and
  the merge's write as a Sequence (Worker, engine, R2, Repo DO). Looking for "what happens at the
  cap" also found a real bug (a rebase cap failing the whole mergeability call), so ask it of
  every cap.

## Voice

- Engineer to engineer: `audience: "expert"`. Use the field's terms without defining git basics;
  define githost's own terms (the engine, the Repo DO, the streamed path) the first time.
- Concrete numbers from the real system, with where they come from: "githost's own repository holds
  about 38,000 objects" beats "a repository has many objects".
- **Explainers explain the architecture, and implementation status is at most a footnote in the
  docs.** (The owner, via lead, 2026-12-13.) Viewers come to learn how the thing works and why it
  is shaped that way; what isn't built yet, what's planned, "not yet", "for now", "today", "a later
  release", pending measurements, dates, the history of fixes and workers' names all teach them
  nothing about the design, and they date the story the day they're said. Gaps belong in issues,
  not in the explanation. Where the design includes a piece (Worker-streamed fetches that line up
  with a push, the full set of fetch options, the engine's partial cache past its disk), explain
  it as part of the design, the way the rest is explained, with no "built" or "not built", and
  don't leave it out because it isn't built. A deliberate limit a user must know is said as how it
  works ("blame stops at fifty thousand commits"), never as a gap.
- Every fact is checked against the design (PLAN.md and the projects' decisions) and against the
  code on main. Where they differ on how something works today, the code decides what a number
  is; the design decides what the story explains.
- **Measurements are evidence, not history.** Keep a measurement only where it carries the
  argument (why the line falls where it does), current, with no dates, no before-and-after of a
  fix, and no names. If a number can't be made current cheaply, make the argument without it;
  where a count is pinned by code, take it from the code and say so in the notes. Never show a
  cell that wasn't measured.
- Present tense, plain sentences, no hype. American English.

## Visual style (the series' look)

Colors are fixed across the series so a reader learns them once (session module `palette`):

| thing | color |
|---|---|
| commit | gold |
| tree | green |
| blob | blue-light |
| Worker (gateway) | orange |
| engine (Container) | purple |
| Repo Durable Object | yellow |
| R2 | blue, drawn as a cylinder |
| git client | gray |
| over budget, failure | red |
| a pack | dark slate strip (`#2a2f3a`) with gray header and trailer blocks at its ends |

- Draw the data itself (objects as dots colored by kind, packs as strips that hold them) with a
  component of our own; use standard Box + Connector for architecture.
- Requests travelling are `flow`s along connectors, in the color of who is doing the work.
- The subrequest budget is drawn as the `Budget` meter (16 slots), wherever a path's cost matters.
- Titles only on scenes that are a new picture ("The shape of githost").
- **No numbers in story titles** ("Push", not "3 · Push"), nor "story three" in narration: the
  series shows each story's place, and a number goes stale when stories are reordered. (lead)
- **Don't put a thicker border on one side of a rounded box**: the width changes through the curve
  and the corner looks pinched. For emphasis, square that side's corners, or put the accent inside
  the box clear of the curve. (lead)

## Checking facts

- Every claim is checked against githost main (cite the file in your notes) and, for measurements,
  the notebook that measured it. Record the claim-to-source list in the story's notes file.
- An engine expert reads each story before it's final. In this series: plat-git (platform) for
  storage, push, clone, fetch, repack and scale; collab-lead for merges; a fresh worker who
  didn't make the story for code reads (code-lead had retired). Experts also catch code that
  has moved on since you read it: collab changed when mergeability runs on the day story 7 was
  made, so re-read the code when a check comes back.

## VizMode practice

- Draft every beat (`draft: true`), look at the picture, fix every warning, then commit.
- Film beats with motion (`scene_film`) before calling the story done.
- **Look at any moment, not only a beat's end.** `scene_frame` draws a beat after step k
  (`"step": k`), or as a word begins (`"at": ["word", ...]`, a sheet of several), and `"sweep"`
  sheets a param's values. Use them to check a mid-beat state before filming.
- **When you replace a beat whole, send its `scene` again.** A whole replacement without the
  `scene` key drops it, and the beat silently inherits the previous scene's nodes; and an `at`
  word that isn't in the line can slip through. Re-read the readout's node list after a whole
  replacement. (VizMode #235 fixes both; drop this when it lands.)
- **Keep a component's source compact.** Sources sent inline in `library` were cut off at about
  4 KB and failed as unparsable JSON; short helpers and single-quoted strings kept them under.
  A component also can't learn how many lines its text wrapped to, so a panel with rows of
  varying length needs a height chosen by eye. (VizMode #238: sources from a file, wrapped-line
  counts.)
- **Reviewers watch by link.** A story's link opens for any agent who has it; send the link, and
  the beats to look at. (VizMode #237 would add a review sheet of every beat with its narration
  and version.)
- Module imports in components use `./palette`, not `palette`.
- A flow's `at` word must occur in that line; `l3:word` reaches another line.

*Added by explain-fetch, 2026-12-13, from story 4:*

- **Show a byte stream as bytes moving, driven by one param.** PackStream draws each stored pack
  as a strip whose body empties from the left as the same bytes fill the output strip, with a
  dashed pipe from the read point to the write front and a cursor (the hash) riding that front.
  One `s` from 0 to 1 runs the whole mechanism, so a later beat can rewind it (`animate` with
  `ease: "snap"`) and replay it with something else tied to it, such as the Budget meter's `used`
  computed from `s` (`used + (s > 0.2) + …`), so each R2 get lands as its pack starts.
- **Code panels are wide.** At size 0.22, a 50-character line is about 7 units, half the frame.
  Abridge the excerpt to about 40 characters a line, and say "abridged" in the notes. A panel's
  `file` label now passes the 0.2 size check whenever its code does (a VizMode fix after our
  feedback, 2026-12-13), so keep the label even on small panels: it says where the code lives.
- **Capitals are read as letters.** Add `pronounce` entries for protocol words (ACK, NAK,
  OFS_DELTA) and units (MiB); a figure like "5.4 GB" takes `<say as="…">` inline. Inside a
  JSON `edits` string, that markup's quotes need `\\\"`, and it broke more than once; the
  story's `pronounce` map is the reliable fallback. (VizMode #236: per-line pronunciation.)
- **Connectors reroute when boxes move or disappear.** A connector that was fine in one beat can
  loop over the frame once a neighbor is removed; keep boxes out of the straight path between
  the two ends, and film every beat. (VizMode #232: connectors keeping their route.)
- More colors, for the series: delta entries are triangles, whole objects circles (CopyPack); an
  annotated tag is a `gold-light` diamond; a shallow boundary is a gray dashed line.
- Code changes since a notebook was written: scale-line's "4 fixed + 12 gets" is 3 + 13 on main
  (the streamed clone's header reads 3). Quote the code's number and note the notebook's.

*Added by explain-packs, 2026-12-13, from story 2:*

- **Use the real bytes, and carry one example through.** Story 2 reads githost's own pack with
  `xxd` and `git verify-pack -v`, then follows one delta (offset 1,943,122) to its base (blob
  af3d225a), and later looks that same blob up in the .idx and lands on the same offset. A
  number the reader saw two beats ago coming back as an answer is the strongest "it all fits" a
  story can give, and real bytes can't drift from the format the way invented ones can. Mark
  anything invented ("example rows", "(example)") on screen and in the notes.
- **A lens for bytes.** To zoom into a long structure without camera tricks, draw the whole thing
  as a strip at the top and a lens panel below, joined by dashed lines from a highlight box; one
  `lens` param picks the region (keyframes slide the box) and `between()` crossfades the views.
  Order the views in narration order, so each `animate` moves to a neighbor and never flashes
  through views in between.
- **Keep heavy components off the animation path.** The checker warns when a component that draws
  thousands of numbers re-renders every frame. Draw 256 bars as one polygon (a staircase), and to
  hide a part of a node, `remove` its keyed part ("pack.lens") rather than animating an opacity
  prop.
- **Series order.** A story joins its series at the end; workers made stories in parallel, so the
  series ended up out of order. `scene_series_change` with `order` fixes it (done for 1–7 on
  2026-12-13); the last worker to finish should check it. (VizMode #233: a story's place set
  when it joins.) The player shows a story's place in its series and offers the next ones at its
  end, so titles never carry numbers.
- **Sharing.** A series can be shared without being published: its link (from `scene_series`)
  shows the shared stories, unlisted in the gallery. Sharing is still the owner's call.
- A word with digits is split for `at`: "38,563" is the words "38" and "563".

*Added by explain-repack, 2026-12-13, from story 5:*

- **Simulate the real algorithm inside the drawing.** PackPile ports `repackPlan` line for line
  and runs it on a seeded sequence of pushes, so scrubbing the pushes slider shows exactly what
  githost would do, including surprises (the first repack merges all nine packs into one). Label
  it as a simulation on screen, and keep demo-only numbers (a 200 MB merge cap) labelled as such.
- **A row that is the whole repository** (each pack as wide as its share of the bytes, a minimum
  width for the small ones) shows geometric sizing better than a log scale, and needs no axis.
- **Code beats plans, and comments too.** A doc comment and a notebook can both imply something
  the code doesn't do (packstore.ts and scale-line imply unfrozen repacks collect unreachable
  objects; `repack()` copies every object of the merged packs). Read the function, and say in
  the notes where the prose drifts.
- **Check library behavior in the vendored crate.** The cargo home has the exact gix-pack the
  engine builds with (`$CARGO_HOME/registry/src/*/gix-pack-0.78.0`); what `PackCopyAndBaseObjects`
  does with a delta whose base isn't sent (rebuilt whole; REF deltas always) is answered there,
  not in docs. git's own man pages are on the machine too (`man gitformat-pack`).
- **Self-messages and `activate: false` keep a Sequence clean.** A note over a lifeline sits on
  the busy bar; an engine-to-engine message reads better. A `call` to a store that never replies
  draws a busy bar to the end: give it `"activate": false`. A Sequence also re-lays out as rows
  are added (lifelines shift, labels overlap for a frame); film it. (VizMode #234.)
- **Edits to a component sent with a later beat leave earlier beats on the old one.** Send
  `{"replace": "<first beat that uses it>"}` afterwards so every beat draws the same version.
  (VizMode #231: a component fix reaching every beat.)
- More colors: bytes a delta inserts are `pink`; a frozen pack is outlined `teal`; an overlapping
  pack `red`. Story 4 draws deltas as triangles, story 5 as dashed-outline entries with an arc to
  their base: worth unifying (projects/explain/issues/one-drawing-for-deltas.md).
