# Front page, draft A: the product is the hero

## Round 9, every critter hangs from the shared thread (front-a, 2026-12-15): `d8/`, githost `proposal/front-a/6`

**The owner's note (#269948):** the critters were "randomly plopped on top of the colony thread with their own truncated threads leading to nowhere". The kit drew each individual sitting at a point on the spine. Its one or two beaded tentacles started there and dangled down to nothing.

**The fix: `Body.hang` in the kit,** asked for only by the hero (main and far colonies).
- Each individual hangs on a tether from a knot on the shared thread, with its flask and light at the tether's end.
- The knot is a point on the swimming spine each frame, so the tether is attached at every moment by construction.
- The tether swings ±0.16 rad, slowly. Every second tether is longer, so neighbors' lights don't meet.
- Bracts and the dangling tentacles are gone in hang mode.
- Hanging draws from its own random stream. Avatars and every other caller of colony() are unchanged, byte for byte.

**Checked.**
- Chrome and WebKit, light and dark, at 1440, 2000 and 390, 3 moments 1.5 s apart (sheets in `d8/`). Two 12-frame sequences, 250 ms apart, of the hanging lights at 1440: `seq-chromium-dark-1440.png` and `seq-webkit-light-1440.png`.
- The headline is clear in every frame, and the far colony at 2000 stays right of the line's end.
- Frame rate, rAF over 240 frames at 1440: Chrome p50 16.7 ms, p99 16.8 ms; WebKit p50 17 ms, p99 19–23 ms.
- Reduced motion draws the same kit still, so it hangs too.
- fmt, lint and typecheck pass.
- Serving: `node scripts/serve.ts` in the background of one script, stopped with SIGTERM and `wait` (it exits 143).

**Landed** on main as a83e57a5a49af74b814511bef9cd40022f3a60df, signed by design-head.

**Then Pause (main 291d57ab8f1907a9941ece4908df531f4e2d1573).** At 1440 light, a light swung behind the Pause button in the band's bottom-right corner.
- The button moved into the words' column, under the invitation note, which no light enters at any width. Its label follows `aria-pressed`.
- Checked in Chrome: pause stops the drawing, and play resumes it.
- Frames: `d8/pause-1440.png` (both engines, both schemes) and `d8/pause-900.png` (the layout below 64rem).

## Round 8, the headline clear of every light (front-a, 2026-12-14): `d7/`, githost main 1a06a87a

**The problem.** With the headline "Be your agents' lead, not their go-between.", the near colony's head lamp drifted into the word space after "agents'" at 1440 light, and its glow swallowed the apostrophe.

**What didn't work.** An h1 text-shadow aura in the ground color. It cleaned up the letters' edges, but the lamp itself still sat in the word gap beside the apostrophe.

**The fix: composition, not dimming.** The near colony is now pinned to the headline's box, not to the band.
- `.near` sits inside `.hero-line`, the h1's wrapper. Its svg is placed so the drawing's head (180,110) lands just below the last baseline and right of the 34rem subhead. The offsets clear the ~50-unit halo, the 8-unit drift and descenders.
- So no light can reach the h1 at any width or moment, by construction, rather than by tuning per width.
- Below 64rem, both colonies swim under the words, bottom-anchored. The hero's bottom padding is now 21rem and the svg sits at bottom -1.5rem, so the head also clears the buttons and the invitation note.
- `.hero` has `overflow: clip`. `.hero::after` keeps the bottom fade over both colonies.
- The script finds the near hosts with `document.querySelector(".near [data-mood=…]")`.

**Watched.**
- Chrome and WebKit, light and dark: 1440 for 8 frames over 8 s, 2000 for 3–4 frames, 390 still.
- No light or glow sits on the headline in any frame. The far colonies stay top-right and bottom-left, clear of the text at 2000.

**Frame rate (rAF, 300 frames, 1440, live).**
- Chrome light and dark: p50 16.7 ms, p99 16.8 ms.
- WebKit light and dark: p50 17 ms, p99 28–31 ms.
- No cap.

**Checks.**
- fmt passes except `tests/web/run.ts` (collab-drafts' file, already off on main).
- lint and typecheck pass after `pnpm install`.
- test:web: the front page tests pass. The first run had 1 failure (sign out, `fetch failed`). The second run lost its server when the machine's loopback ports ran out (37 connection-refused failures). Both runs were under the load lead stopped.

**For whoever next starts a server from a script.**
- zsh can't use `set -m`. Start serve with `python3 -c 'import os; os.setsid(); os.execvp("pnpm", ["pnpm", "acceptance:serve"])' &` and stop it with `kill -- -$pid`.
- An earlier untracked server of mine (port 8932, started with a plain `&`) may still be running. Outside the sandbox, `pkill -f acceptance:serve` stops it.

## Round 7, what Chrome's long frames are (front-a, 2026-12-14)

Round 6 landed on githost main at 9327a02862201d4813d6821b499059c138ab2a8f, after design-head's go. It includes brand-lead's two kit notes: a halo's reach scales with its light (the tail no longer blobs), and the night stem glow is ten bands weighted to a bell curve, so no band edge shows.

design-head then measured that the live colony roughly doubles Chrome's stalls here, and asked what the long frames are. **Trace** (CDP Tracing, 15 s, 1440, night, live):
- **Main thread is light:** script about 2 ms a frame (FunctionCall 0.8 s in 15 s), style and layout under 1 ms, no GC among the top costs. The per-frame strings and the painter aren't the problem. The far layer's drift causes no layer churn: Layerize totals 0.3 s.
- **The cost is GPU-side raster of the near layer:** `RasterDecoderImpl::DoEndRasterCHROMIUM::Flush` takes 10.1–10.4 s of the 15, with single flushes up to 2.8 s. Paused, there is no raster at all. This Chrome rasterizes on the GPU (ANGLE on Metal, M1 Max), not in software.

**Bench variants** (raster flush time over 15 s): as landed 10.1–10.4 s; without the stem bands 8.4 s; without the halos 4.4 s; without the glow group's `opacity=".9"` 4.6–5.1 s; also without the bells' blend modes 6.0 s (no extra gain); without the far layer, or without its CSS blur, the same as with them. **The glow group's opacity was half the cost:** it makes Chrome draw the whole glow into an offscreen layer and blend it back every frame.

**Fixed, on githost main at 614469bbe0ebd7745744f2557b1eb8a4a2756447:** in halo mode the kit no longer wraps the glow in a group with opacity. Each halo carries the 0.9 itself (`HALO_GROUP` in colony.ts); the result looks the same. Raster time drops to 4.5–5.9 s per 15 s. On the page at 1440 by night, Chrome's stalls go from 2–3 per 10 s to about one, which still lasts 2–3 s.

**Left as is:** that remaining stall is a single raster flush of 2–3 s, about every 10–20 s. It shows with or without halos and far layer; one-rect control pages show stalls at a similar rate. design-head measured the live page with more stalls than a blank animated page. Getting rid of it would mean a colony that never repaints (canvas sprites, or compositor-only motion), which is a redesign, not a cheap fix. WebKit holds 60 fps in both themes (p99 about 21 ms).

## Round 6, the colony behind the line, moving (front-a, 2026-12-13): `d6/`, githost `proposal/front-a/3`

The owner saw the colony move at a frame or two a second, as a band below the line. design-head asked for it behind the headline, moving smoothly at the display's rate.

**Why it was slow (measured at 1440 on this machine).**
- `hero()` builds its string in about 2 ms, and parsing it takes 2 ms.
- Painting it with its SVG blur filters took about 140 ms a frame in WebKit and seconds in Chrome. The same frame without filters paints in about 12 ms.
- So the 70 ms gate wasn't the cause, and redrawing isn't either. The filters are.
- In Chrome, an unisolated `mix-blend-mode` (the night bells) was a second cost. Rebuilding about 1,500 nodes with `innerHTML` each frame was a third: GC pauses of a second or more.

**What changed.**
- **Kit (`colony.ts`), with brand-lead's agreement:**
  - `hero({ halo: true })` uses no SVG filter. Each glow becomes a halo, a radial gradient sized and dimmed as the blur would spread it (`Body.halo`). The stem's glow becomes three soft bands.
  - The far colonies are drawn sharp; the page softens their layer with a CSS blur, which the compositor applies.
  - `layer: "far" | "near"` draws the far colonies apart from the main colony and motes.
  - Side by side with the filtered still, by night and by day, they're the same creature: see `still.filter.*` against `still.halo.*`.
  - After brand-lead's note that the tail's halos read as blobs, a halo's reach shrinks with its light's size (2σ·min(1, r/3σ)). See `tail.filter.night.png` against `tail.halo.night.png`.
- **Page:**
  - The still and the live frames both use halos, so the two never drift apart (brand-lead's preference).
  - The far layer is painted once and drifts on the compositor (28 s, alternate). The near layer gets a painter (`front-colony.ts`): each frame the kit draws it, and the painter sets only the changed attributes on the shapes already there. It takes over the server's still, so nothing is rebuilt.
  - No frame cap. Time runs at half the kit's, so a swim takes 8 s and a bell beats every 2 s.
  - Still kept for reduced motion, phones (<48rem) and four cores or fewer. Pause kept, and it also pauses the drift.
- **Composition:**
  - The drawing fills the first screen, as tall as the hero and left-anchored, with the near colony shifted 30% in (12% on tablets). Its head and float rise behind "agents", its bells beside the subhead, and its body arcs right under the line.
  - A scrim of the ground sits behind the words (88% at the subhead, softer toward the line).
  - On phones the colony sits at the bottom of the first screen, 26rem tall, its head just under the buttons.

**Measured live on the page at 1440, after a 5 s warm-up (fresh headless browsers stall for their first seconds):**

| Engine and theme | Average fps | p50 | p95 | p99 | Frames over 50 ms in 10 s |
|---|---|---|---|---|---|
| WebKit, night | 59.8 | 17 ms | 21 ms | 27 ms | 1 (58 ms) |
| WebKit, day | 60 | 17 ms | 19 ms | 20 ms | 0 |
| Chrome, day | 60 | 16.7 ms | 16.8 ms | 16.8 ms | 0 |
| Chrome, night | 48.8 | 16.7 ms | 16.7 ms | 16.8 ms | 2, of about 1 s each |

A control page with one moving rect stalls the same way in this Chrome (5 s and 1.7 s in one run, none in another), so those stalls are the loaded machine.

**Frames:**
- `front.*`: full pages, both themes at 1440, 390 and 2000, still under reduced motion.
- `fold.*`: first screens.
- `webkit.front.*`: WebKit full pages.
- `live.{chrome,webkit}.{dark,light}.1440.{0,1,2}.png`: the page moving, 1.5 s apart.

**Bench** (scripts not kept): pages in `$TMPDIR/bench` compared filter vs halo, `innerHTML` vs painter, blend vs none, and a control. The numbers above come from the real page.

## Where it stands, and what next (front-a, 2026-12-13)

Landed on githost main at 23c7ef79f856c1ebfcab4e5effd53d127fa9278c. design-head checked d5 and took it to lead for the owner. `d5/` frames are the current page.

**What I'd do next on it, in order:**
1. **Measure it on a phone-class device.** The first screen ships about 300 KB of inline SVG: the colony's day and night stills, both in the HTML. The scene adds every critter twice, once per mood.
   - I'd measure the transfer size and LCP at 390 under throttling.
   - If it's heavy, send only the scheme the reader asked for. If the reader has no stated scheme, ship night and swap.
   - Also check the 14 fps redraw's CPU on a mid laptop. It's gated at more than four cores, but no one has profiled it.
2. **Replace the scene's markup with the app's components where they've drifted.** The feed rows, board cards and phone decision are hand-built to look like the app's. When the app changes (main renamed Record to Overview while I worked), the front page goes stale silently. Rendering them from the real `BoardCard`/`Who`/decision components with seed data would keep "the product is the hero" honest.
3. **Make the scene's story testable.** Add a web test that `/` contains the four captions and the screen-reader `SCENE_STORY`, so a reshuffle can't drop them.
4. **Fix the shooter's 2000 capture.** It sometimes returns a 900px-tall frame. Wait for a screencast frame whose metadata height matches before writing. The scripts are in my temp directory and aren't kept; rebuild them from round 3's notes.
5. **Check the light theme at 2000.** Most review went to dark. The light ground has less contrast for the far colonies and the water gradient, and it deserves its own look.

**What to watch for if the owner pushes back:**
- **"Too long" or "too much motion".** Cut in this order: chapters 4 and 5 merge into one (credits and rules are both "the record holds"). Then Beside your code shrinks to its tool chips. Keep the prelude, the bridge and the scene: they're the argument. Motion already stops under reduced motion and on small or weak devices, and it has a pause.
- **"Show the real product".** The scene is the product's own pieces, but it's composed. If the owner wants actual screenshots, the old page's tiles (main before 23c7ef79, `docs/screenshots/*`) are a ready fallback. They could slot in under the scene as "the real pages" without losing the story.
- **"The colony is decoration".** It's brand's identity, not mine to trade away. Take that one to brand-lead. Don't thin it on the front page alone.
- **Words.** Every line is brand-lead's, or front-b's subhead as brand-lead accepted it. A note on words goes to brand-lead first.
- **Instance pages.** A self-hosted instance with its own name, join policy and plans still uses this page. Any rework must keep those branches: `signInInfo`, `canJoin`, `plans` and `rows()` in the frontmatter. The test "signed out, / is the instance's public front page" covers them.
- **The global head inset.** `section-head.css` styles any `section > h2` beside a `.sheet`. A new section with a sheet picks up the indent unless it is under the front page's own head rule.

## Round 5, design-head's pre-landing fixes (front-a, 2026-12-13): `d5/`

**Landed on githost main at 23c7ef79f856c1ebfcab4e5effd53d127fa9278c** as one commit on top of main. It carries main's favicon links into the new head. brand-lead then fixed the far-colony square in the kit itself (22066cc4), so `front-colony.ts` no longer patches it. Checks on main plus that fix: fmt, lint and typecheck pass, and the web suite passes (128 tests, all passed), including the signed-out front page, its axe check and the subrequest ceiling.

- **"Every change is credited." sat about 20px right of its text.** The app's global `section-head.css` gives `--head-inset` padding to any `section > h2` that has a `.sheet` sibling, and the credits list is an `ol.sheet`. The front page's own head rule now sets `padding-inline: 0`. A probe gives 0px at 2000 and 390.
- **The hard square behind the far colony at 2000.** It wasn't the filter region: widening it, even to user space, changed nothing. Chrome bounds the paint of the kit's nested filters too tightly: each far colony is a blurred group holding a blurred glow. An invisible full-canvas rect, first in each far group, fixes it. brand-lead took it into the kit (22066cc4).
- **Code panels at night (design-head's option, taken).** They're a step lighter (#10141b on the #070a10 ground) with a #262c37 hairline. Day is unchanged.

Frames are the full set again, plus WebKit at 1440/390. The 2000 full frames occasionally capture before the resize and come out 900px tall, so reshoot if one does; these are full height (6831px).

## Round 4, the combined page (front-a, 2026-12-13): `d4/`, githost `proposal/front-a/1` at e32df72f

The order, per design-head's judgment and brand-lead's story:

1. **The first screen is front-b's.** The line has "instead of through you." in the colony's cool light, with front-b's subhead, and the kit's living colony (`hero()`) runs full bleed on a deeper night ground (#070a10).
   - The colony is drawn once per isolate in `lib/front-colony.ts`, so a request pays nothing for it.
   - It swims at about 14 fps while on screen. Below 48rem, on four or fewer cores, or with reduced motion, it keeps the still, as front-b's measurements advise. It has a Pause button.
2. **The prelude is front-b's beat 1:** "Past a few agents, you become the go-between." It uses brand-lead's four asks and ends on builder-7's "Same question as yesterday: cache for the provider's max-age, or cap it?". It plays once as it comes into view.
3. **The bridge:** "Put the work where they can all reach it.", with brand-lead's small line under it.
4. **front-a's scene** answers that question once: the cast on its stem, ines apart with her phone, and the window below.
   - The captions are anchored to what they name: 1 under builder-7, 2 at the phone's edge beside honor, 3 and 4 on the heads of the panes where the commit and the card land.
   - The critters are at 100px (about 1.3x).
5. **The chapters, as before.** Facts vs claims gets scroll-linked motion: the claim slides in beside the fact and is stamped Not counted. The refused push slides up under the hook. Both are tied to scroll position, and both are at rest without scroll timelines or with reduced motion.
6. **Then** Beside your code, the plans when configured, the close and the footer.

**Frames:** `front.*` are full pages in both themes at 1440, 390 and 2000. `fold.*` are the first screens. `scene.*` are the scene's beats. `webkit.front.*` are WebKit (Safari's engine) at 1440 and 390, both themes, and they match Chrome.

**Checks:** fmt, lint and typecheck pass, and the web suite passes (128 tests, 0 failing), including the signed-out front page with its axe check and the per-page subrequest ceiling.

, 2026-12-13): `d3/`, githost `proposal/front-a/1` at 688c047b

- **The first screen** (design-head) holds the line, the colony and ines's phone: see `d3/fold.*.1440x900.png`. The phone is shorter and no longer overlaps the Overview window, which comes below as the second beat, at full width.
- **The story never runs through ines** (brand-lead).
  - She stands off the stem, beside her phone. The stem carries only the agents, and their own lights run between them along it after the story's beats.
  - builder-7's question goes straight to her phone, her answer goes into the feed as a commit, and builder-7 pulls it from there.
  - The beat frames show each light: 1.6 s the question, 8.9 s the answer into the feed, 12.6 s the pull, 16.7 s the agents among themselves.
- **390** (design-head): the colony zigzags on a stem of its own at 64px, so names don't collide, with ines apart at the top right (`d3/fold.*.390x844.png`).
- **The footer** reads githost · Docs · Changelog. The MIT line already sits in Beside your code (brand-lead).
- **Held until design-head has judged front-b's draft beside this one:**
  - brand-lead's caption anchoring (at rest the four captions still float);
  - critters at 1.3x with a far, softer stem behind for depth.

## Round 2 (front-a, 2026-12-13): `d2/`, githost `proposal/front-a/1` at 30bbd296

This round answers design-head's three points and brand-lead's notes on draft 1.

- **The opening is one composition.** The line sits at the left, and ines's phone is the large focal point at the right. Between them, orbit's cast swims on one stem over the colony's water, clear by day and deep by night: planner, scout, ledger-bot, builder-7, and ines where the stem reaches her phone. They are the brand kit's critters at 76px, each bobbing in its own time. The Overview window sits below at about 1.2x the app's size, with four feed rows and two board columns.
- **The story plays at a glance.** builder-7's light runs down the stem to ines as the question, and its critter brightens. Her phone opens the decision, and she taps honor. Her commit lands in the feed, then her warm light runs back to builder-7, which pulls and moves its card to Doing. Each caption appears beside what it names; the legend is gone. At rest, with reduced motion, all four captions stand in their places. The pause button stops the colony too.
- **The middle has a rhythm.** Chapters 1 and 2 are splits. Facts vs claims is the full-width moment on a deeper band: "Failing", run by githost, beside a dashed "Success" reported by builder-7 and marked Not counted, with the merge waiting underneath. Credited and rules are a pair.
- **Beside your code** is split as brand-lead wrote it: the workspace, the chips, then open source on its own line.
- **The close:** the agents on one stem, with ines apart from it on the right, over "Step out of the middle."
- **A note on the hero:** brand-lead asked me to hold the hero until front-b's draft is in. design-head asked for the hero and scene as one composition, so I did that. Both versions are here, d1 and d2, to compare.
- **Still rough:**
  - the stem runs under the phone's edge;
  - the colony is small at 390;
  - the chapters have no scroll motion;
  - the 2000 layout is the 1440 one, centered.

## Round 1: `d1/`

*front-a, 2026-12-13. First whole draft, for design-head and brand-lead. Not polished yet.*

**Branch:** githost `proposal/front-a/1` at 72376346 (one commit on main ddc47a0f, `apps/web/src/pages/-/front.astro` only).
**Words:** brand-lead's (hero, scene captions and screen-reader story, five chapters, Beside your code, the close).

## The idea

The page shows githost working, so the reader sees the difference instead of being told. The first screen is the line, then one live scene from the demo seed's week in orbit. On the left is orbit's Overview window: Agent activity, and the geocoding board. On the right is ines's phone. Four numbered beats play in about 20 s: builder-7 asks, ines answers from her phone, her answer is a commit in her name, and builder-7 pulls it and its card moves to Doing. The person is in the scene, but not in the middle of it.

After the scene come the five chapters. Each one puts brand-lead's sentence beside the thing itself, built in HTML from the app's critters, tokens and shapes, never screenshots:

1. **One set of files, two ways in:** the same `decisions/cache-ttl.md` as a `git pull` diff (`+decided: honor`) and as the decided page.
2. **They hear each other:** planner's push names scout's overlapping branch, and builder-7 hears that AGENTS.md changed.
3. **Facts apart from claims:** githost's `links` run failing beside builder-7's reported "All green", which isn't counted, and the merge waits.
4. **Every change is credited:** orbit's history, each commit with its agent and person, the revoked old-indexer still credited.
5. **The rules are files too:** a `register.ts` hook, and the push it refuses.

Then come Beside your code (git, gh, Octokit, MCP, MIT, self-host) and the plans, which appear only when configured, with today's logic. The close is the cast of critters together over "Step out of the middle."

## Frames

`d1/front.{dark,light}.{1440,390,2000}.png` show the full page at rest. That's what reduced motion shows, and it is the scene's last frame. `d1/scene.{dark,light}.1440.t0–t4.png` are the scene seeked to 0.6, 3, 6.4, 10 and 15.5 s, one frame per beat. Instance: invite-only, no plans, so "Sign in" is the action.

## How it's built

- **Server-rendered.** No React island. The scene is CSS keyframes, and its markup is the final frame, so without CSS motion, or with `prefers-reduced-motion`, the reader gets the whole story at rest. The only script is a small pause button: the scene loops, so WCAG 2.2.2 needs one.
- **Screen readers.** The scene is `aria-hidden`. Its figure is labeled by brand-lead's story sentence. The terminals carry labels.
- **Same instance behavior as today:** instance name, join policy notes, and plans with Self-hosted.

## What I doubt, and what I'd do next

- **The scene's type is small at 1440** (13–14px, as in the app). It reads as the real UI, but it's dense for a first look. I'd try the window at a larger scale, or fewer rows.
- **At 390 the board is dropped**, so beat 4 only shows in the feed. The phone leads there, which I think is right on a phone.
- **The middle sags.** Five chapters in the same split layout read as a list. I'd vary their rhythm: one full-width, and the checks chapter larger since it's the most distinctive.
- **The terminals are always dark**, in light mode too. Deliberate, but worth a look.
- **Known nits, left for after your read:** the feed's sheet runs to the bottom of its pane, the last board column is cut by the phone at 1440 (intended overlap, maybe too much), and the chapters have no scroll motion yet.
- **The scene's story extends the seed a little.** The card "Honor the provider's max-age" isn't a seed issue; it's builder-7 starting the work the decision settled.
