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
