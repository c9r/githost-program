# Whole-series cold viewing (explain-lead, 2026-12-13)

A fresh agent with no code watched stories 1–7 in order, after each had its own cold viewing.
Findings between stories, condensed; series-facts.md settles each against the code.

## Contradictions
- a. Running example: story 3 ends at five live packs (c41a, 22 obj, 0 dup); story 4 starts from
  four. Story 2's seq 5 is 9b2e (10 objects, 2 duplicates); story 3's fifth is c41a.
- b. Story 3 map: "a push is the one request that brings new objects in"; merges (7) and rewrites (5)
  write packs too.
- c. Story 3: a pack is live when its row joins with a moved ref; story 7's merge lists its pack
  (addPack) before the move, which can 409.
- d. Overlap: story 5 map "duplicates = 0"; stories 4 and 7 use the Repo DO's may-overlap mark.
- e. Compare: story 6 "100,000 commits a side"; story 7 "10 s or 300,000".
- f. Capped blame: story 6 under 400 MB (366); story 7 about 230 MB.
- g. Repack: story 5 432 MiB; story 6 453 MB (same measurement).
- h. Clone's Repo DO calls: stories 1, 4 two (authorize, pack list); story 3 push one; story 6 drops
  authorize.
- i. Story 7 merge's "six" excludes the credential check every other count includes.
- j. Engine lifecycle: story 3 "every request reaches the same engine … no download"; story 7
  "sleeps … refilling its disk from R2"; story 6 restarts it on a larger type. On-disk caches?
- k. Story 6 "every live pack sits there" vs its partial cache past ~7 GB.
- l. Story 5 "the packs story's rule of eight" (it's stories 1 and 4); stories 6 rule and 7 whole
  restate "at most eight" without story 5's frozen-pack exception.
- m. Fetch packs: story 4 deleted when the stream ends; story 5 "held up to a day".
- n. Story 6 shapes name 1 and 5 GiB repositories, then use a 2 GiB one.
- o. Story 6 "staged pushes at most 100 MB each" vs story 3's large pushes.

## Diagram drift
Story 2's where/list/disk redraw the layout differently. Story 3 adds Account DO and an outbox label.
Story 5 adds Repo DO→engine and Repo DO→R2, which 6 and 7's final picture drop. Story 6 names an
Engine DO never introduced. Story 7 adds Cache API, a search queue and consumer. Story 7 whole says
"four parts" and draws the simplest picture. R2's caption drifts; R2 also holds tmp/ and segments.

## Repetition
Streamed-clone arithmetic (1, 4, 6); "every live pack passed this check" (2, 3 twice); no-thin
(2, 3, 4, 5); delta format (2, 5); duplicates framed four ways (2, 3, 4, 5); memory figures twice
(1 and 6; 5 and 6); "engine reaches R2 only through the Worker" in every story; 64 MiB parts (3, 7);
disk rebuilt from R2 (1, 2, 3, 7); every opening a full-beat redraw.

## Gaps
Engine DO and container lifecycle; forks (story 5 rewrite); pull requests and branch protection
(5, 7); archives before story 7 (5, 6); ref advertisement measured (6) but never shown (4); Repo DO's
own budget and outbox; who deletes what never gathered; why not stream up to 13 packs; story 6's
Next omits search and mergeability.

## Flow
Story 4 doesn't pick up story 3's ending; story 3 doesn't use story 2's handoff until its check beat.
Story 7's whole closes story 1's opening, on a simpler picture than the series built.
