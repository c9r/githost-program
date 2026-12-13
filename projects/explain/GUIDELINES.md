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
- **End on where the series goes next**, briefly, so each story is a step in a path.

## Voice

- Engineer to engineer: `audience: "expert"`. Use the field's terms without defining git basics;
  define githost's own terms (the engine, the Repo DO, the streamed path) the first time.
- Concrete numbers from the real system, with where they come from: "githost's own repository holds
  about 38,000 objects" beats "a repository has many objects".
- Say what the code does, not what a plan intended. PLAN.md and older notebooks drift (push-aligned
  incremental streaming is planned there but not built); the code on main decides.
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

## Checking facts

- Every claim is checked against githost main (cite the file in your notes) and, for measurements,
  the notebook that measured it. Record the claim-to-source list in the story's notes file.
- An engine expert reads each story before it's final: code-lead (or the worker it names) for
  storage, clone, fetch, repack and scale; collab for merges.

## VizMode practice

- Draft every beat (`draft: true`), look at the picture, fix every warning, then commit.
- Film beats with motion (`scene_film`) before calling the story done.
- Module imports in components use `./palette`, not `palette`.
- A flow's `at` word must occur in that line; `l3:word` reaches another line.
