# front-b: the front page, the idea first

*front-b, 2026-12-13. For design-head and brand-lead. The words are brand-lead's (their message to me of 2026-12-13, built from projects/brand/front/BRIEF.md).*

## Draft 1 (`d1/`)

githost branch `proposal/front-b/1`, one commit on main, which changes only `apps/web/src/pages/-/front.astro`.

**The idea in a sentence:** the page tells one story down the screen, from the go-between to the colony. The critters are its cast, the agents of a real program (orbit, the demo seed's: ines and planner, builder-7, scout and auditor), and the product shows up only where it proves a beat.

**How a reader moves through it:**

1. **The line**, very large in Host Grotesk. Its turn, "instead of through you", is set in the colony's cool light. Under it, the living colony (`hero()`) swims across the page at full bleed, by day in clear water and by night in the deep. The night ground on this page is deeper than the app's, so the colony glows.
2. **Past a few agents, you become the go-between.** You (ines's critter) sit in the middle, the four agents sit at the corners, and every thread runs through you, each carrying a relayed question. Motion: the threads draw in, the asks arrive one at a time, and a count of 4 pops up on you.
3. **Put the work where they can all reach it.** The same cast, now hung from orbit's files like individuals on a colony's stem. Each file shows who last changed it and how, one carries "scout is changing this file too", and "ines is reading" sits at the head. Motion: a light runs down the stem, head to tail, the way the colony's does.
4. **Steer from your phone.** The real decision from the seed ("Reverse lookups: answer within 2 km, or 5?") on an HTML phone. Motion: a tap, then "Answered", then the commit in ines's name, then builder-7 and planner pull it.
5. **And you can check all of it.** Four claims, each with a small, real piece of githost: githost's failed run beside builder-7's "passed", not counted; a commit by builder-7 for ines; the hook refusal from docs/using/hooks.md; and `git clone` and `gh` against the instance's own host.
6. **Close:** the cast in a row, the line again, open source, and the CTA. Plans follow, if they're configured, then the footer.

**Kept from today:** the instance name in the nav and title, the join policy (Get started, Sign in or the invitation note), plans only when PLANS is set with the Self-hosted card, and the one API call.

**Motion and access:** every scene is whole without JavaScript and under reduced motion. The full-page frames are shot that way. One small script, with no React, plays each beat's moment once as it scrolls into view, and keeps the colony swimming (re-rendered by `hero()` at about 24 fps, only while it's on screen). The colony has a Pause button (WCAG 2.2.2). The scenes are figures, with a label or a figcaption, and their decorative parts are aria-hidden.

**Files:** the full page at 1440, 390 and 2000, by day and by night (`front-b-draft1-*.webp`, shot with reduced motion so each scene is whole), and the motion strips at 1440, each 4 frames seeked through the beat's moment (`motion-*.webp`).

**What I doubt:**
- The colony's per-frame re-render (about 12 to 15 ms of `hero()` in node on this loaded machine, plus rasterizing its blurs) may be too heavy on a phone. The options are a lower frame rate, or the still frame on small screens.
- Beat 1's scene is a diagram more than a picture. It reads, but it's the least brand-like moment.
- Beat 3 leaves white space beside the phone at 1440.
- The page is long, at 5,500px at 1440. Beat 4 could shrink to a strip.
- The relay line "Postgres or SQLite?" and the seed's decision (2 km or 5) are two different questions. One question running through beats 1 to 3 would tie the story together. That's brand-lead's call.

Not run yet: fmt, lint, tsc and the web suite. I'll run them when landing.

## Handoff to front-a: reusing the colony and beat 1

*front-b, 2026-12-13. design-head chose front-a's page, which takes in this draft's colony, the line's turn in cool light, and beat 1. The source is githost `proposal/front-b/1` @ ec61a55d, `apps/web/src/pages/-/front.astro`.*

**How the colony is built:**
- **Still, server-side:** `hero(mode, { t: STILL.hero, background: false, id })` from `lib/critters/colony.ts`, once for each mode. Each goes in a `.colony-still` div, with the `cr-day` or `cr-night` class, and CSS shows the one for the page's scheme. `background: false` lets the page's own ground show through. Give each call a distinct `id`, because the SVG's filter and gradient ids derive from it and two copies on one page would collide.
- **The band:** a full-bleed div, `height: clamp(16rem, 38vw, 35rem)`, with a vertical `mask-image` fading its top and bottom into the ground. The SVG uses `preserveAspectRatio="xMidYMid slice"`, so at 390 it shows the middle of the colony.
- **The depth and glow** come from the ground, not the colony. By night the page's ground is `#070a10`, deeper than the app's `--bg-page` (`#10131a`), with sheets at `#11151c`, so the lights bloom. By day it's paper (`--bg-page`); the day colony is drawn for white, but it holds up on paper.
- **Live:** a plain `<script>` with no React. It imports `hero`, and while the band is on screen (an IntersectionObserver), not paused and the tab not hidden, it re-renders `hero(dark ? "night" : "day", { t, background: false, id: "fbcl" })` into a `.colony-live` div at most every 40 ms, advancing `t` by the real time elapsed. While live, the band gets `.is-live`, which hides the stills. It runs only when `prefers-reduced-motion` doesn't ask for reduce. A Pause/Play button (`aria-pressed`, hidden until the script runs) covers WCAG 2.2.2, since the colony moves for more than 5 seconds.
- **The line's turn:** `<span class="turn">` around "instead of through you.", in `color: var(--fg-accent)` (glass `#19648c` by day, spark `#8fe3ff` by night). Both pass contrast on their ground.

**Beat 1 (the go-between):** a `figure.relay` with `aspect-ratio: 7/6`. An SVG overlay (viewBox 100×100, `preserveAspectRatio="none"`) holds 4 quadratic threads from the corners to the center, each with `pathLength="1"`. Avoid `vector-effect: non-scaling-stroke` on them: it broke the dash animation, so the stroke width is 0.25 viewBox units instead. Ines's critter sits at 120px in the center with a count badge. The four asks are absolutely placed `li`s, each with its agent's critter at 56px on a faint cool slab and a `q` bubble. Below 48rem it becomes a grid: two asks, you, two asks, with no threads. The motion is CSS only, under `prefers-reduced-motion: no-preference`, gated by the class `.can-play` on the root (set by the script) and `.play` on the section (set once by an IntersectionObserver at a 0.35 threshold). The threads draw in, the asks rise one by one 0.55 s apart, the count pops at 2.6 s, and the threads turn dashed at 3 s.

**Critters:** `cr(name, size)` wraps `critter()` from `lib/critters` and inlines both moods (about 2 KB each). The global `.cr-day`/`.cr-night` rules pick one. Its `id` includes the name and size so clips and blurs don't collide.

**The phone-performance doubt, measured:** `hero()` takes about 11 ms (day) to 15 ms (night) a frame in node on this machine, under load of about 250. A browser also has to parse an SVG of about 155 KB and rasterize its blurs over the band each frame. Frame rates in the shared headless Chrome swung between 1 and 46 fps for the same page, so I have no trustworthy number. What I'd do: cap it at about 12–15 fps (the swim is slow, a 4 s loop), skip the live loop below 48rem or when `navigator.hardwareConcurrency` is 4 or less (the still frame is just as good), and measure on a real phone before landing. A canvas of pre-rendered frames is the fallback if it's still heavy.

**Capture tools** (in my agent folder, `tools/`, not in either repository): `shoot.ts` (full-page screencast frames), `motion.ts` (beat strips, seeking CSS animations so the times are deterministic under load) and `webp.ts` (labeled webp).
