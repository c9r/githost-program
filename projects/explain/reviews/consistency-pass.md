# The consistency pass (explain-lead, 2026-12-13): the brief every story editor works from

Each story has had its own cold viewing. A whole-series viewing (reviews/series-cold-viewing.md)
found where the stories disagree, repeat or leave gaps; series-facts.md settles each point against
githost main. This pass makes the seven stories one account. Each editor owns one story (stories 1
and 2 share one editor) and edits only that story's VizMode session and its stories/N-*.md notes.

## Decisions, so every story says the same

- **Facts:** series-facts.md is the reference. Where a story disagrees with it, the story changes.
  Use its numbers and units (432 MiB repack; compare: counts to 100,000 a side, walks 10 s /
  300,000 commits; blame measured +76 MB, process peak 366 MB; merge at most 9 subrequests with the
  credential check and pull read; clone and push both make two Repo DO calls).
- **The running example:** story 2's four packs (39,134 + 412 + 31 + 6 = 39,583 objects). Story 3's
  push adds the fifth, c41a (22 objects, 0 duplicates). From story 4 on, the repository has those five
  packs (39,605 objects). Story 2's duplicates example is visibly a hypothetical push, not "seq 5".
- **The engine's lifecycle** (series-facts point 1): story 1 says it once, in a line: each repository
  has its own engine, a container its Engine DO starts on the first call and stops after two idle
  minutes; its disk is a cache refilled from R2. Story 3 builds on it (a staged pack is safe because
  the engine answers only once the pack is in R2). Stories 6 and 7 refer back; story 7's on-disk
  caches are kept "while the engine is awake".
- **When a pack joins the list** (point 2): the invariant for every writer is "a ref never points at
  an object no listed pack holds". Story 3 says a push's row joins only with a moved ref; story 7's
  merge lists first, marked may-overlap; story 3's map must not say a push is the only way objects
  come in.
- **Overlap** (point 3): one definition, the pack list's duplicates column, which the engine's count,
  the Repo DO's mark and a merge's flag all write. A clone streams only if it is a plain full clone of
  1–8 packs, all with duplicates 0.
- **The rule of eight** is story 1's (stated) and story 4's (why, for streaming). Story 5 refines it
  (past five frozen packs, more than 10 GiB) and points back to those. Stories 6 and 7 don't restate
  "at most eight" without the exception; better, they don't restate it.
- **The shared picture:** client, Worker, Repo DO, R2, engine; Worker↔R2 and Worker↔engine double;
  no engine↔R2 line. Other parts (Account DO, Engine DO, queues, Cache API, Repo DO→engine for the
  alarm, Repo DO→R2 for deletes) are drawn only in the story that needs them, and the narration says
  they are added there. Story 7's closing picture adds the Repo DO's alarm line, since story 5 made
  it part of the system.
- **Who owns each explanation; elsewhere, one line referring back, or nothing:**
  streamed-clone subrequests: story 4 (story 1 a one-line teaser; story 6 a table row) · no-thin and
  the delta format: story 2 · duplicates: story 2; overlap and the streaming rule: story 4 · "every
  live pack passed this same check": story 2 · memory figures: story 6 (story 1 teases indexing;
  story 5 keeps only the repack's own number) · "the engine reaches R2 only through the Worker":
  story 1 says it; later stories draw it without saying it again · 64 MiB parts: story 3 · disk
  rebuilt from R2: story 1 (story 3 uses it).
- **Set up before use:** ref advertisement, one line in story 4 (series-facts point 13); forks, one
  line in story 5 before "a fork that still lists it" (point 14); pull requests and branch
  protection, one line where story 7 first needs them; archives aren't named before story 7 (stories
  5 and 6 say "temporary files" or point forward).
- **Openings** take up the previous story's ending in their first line; the full-picture redraw can be
  quicker than a whole beat.

## Standards that still hold

Present tense, the architecture as designed, measurements only as evidence; no implementation status,
dates, history or agent names. One change in the viewer's picture a beat; things appear as said;
film every beat you change; no checker warnings. Don't change the series, its order or sharing.

## Mechanics

scene_open, scene_get with "beat", scene_beat with draft:true, look, fix warnings, commit. Note
changes in your stories/N-*.md. Other editors share the program checkout: if .git/index.lock exists,
wait; fetch and rebase onto origin/project/explain; commit only your file; end the message with
"Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>". Final reply: each change in a line, and
what you left and why.

## Round 2 (after the second whole-series viewing)

The second whole-series viewer found the running example, the counts, blame, the repack and the
engine's lifecycle now agree everywhere. What's left, decided here; series-facts points 3, 7 and 9
have the sources.

- **Captions on the shared picture:** R2 is "one object per pack" in every shared picture (a story
  may say more in its own beats, as story 2 does). Keys (corrected by explain-lead after the round): the pack list stores `r7/<time>-<id>.pack`;
  the R2 object is that key under `packs/` (packstore.ts `packKey`). Draw each where it is. The Repo DO is "refs · pack list · ref log". The engine is
  "Container · .pack + .idx on disk" (story 7 may change it where it says why).
- **Repo DO lines:** story 5 adds Repo DO→engine (alarm) and Repo DO→R2 (delete), and says it adds
  both. Every full picture after it (story 6 map and recap, story 7 map and whole) keeps both.
- **Overlap's writers, one account:** the pack list's duplicates column; the engine's count at a
  push; the Repo DO raising it when another pack was listed after the snapshot the engine checked
  against (two pushes to different branches landing close together); and writers that set it
  outright when they list a pack: a pull-request merge (the Worker's addPack call), a merge-queue
  build. A repack writes 0. Each story that touches overlap says only what it needs and doesn't
  list sources the others contradict.
- **Repo DO calls:** a push and a clone each make two. The push's authorize call also returns the
  pack list, because the Worker knows a push needs it before reading the body; a clone's kind (refs,
  full clone, fetch) is in the body, read after authorizing, so its pack list is a second call; the
  push's second call is the ref update. Story 3 says the push's half in a line; story 4 the clone's.
- **Push size:** a request body is at most 100 MB on Cloudflare's Free and Pro plans; larger zone
  plans admit more. Story 3 says so where large pushes are described; story 6 refers back.
- **Sixteen** is githost's own cap, far under Cloudflare's: every story that says sixteen says it as
  githost's.
- **Owners, again:** the blame and compare numbers belong to story 6 (story 7 refers back); the
  repack's memory mechanism and number belong to story 5 (story 6 refers back); the engine's
  lifecycle to story 1 (others in a clause).
