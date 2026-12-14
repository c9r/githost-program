# Front page, draft A: the product is the hero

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

`front.{dark,light}.{1440,390,2000}.png` show the full page at rest. That's what reduced motion shows, and it is the scene's last frame. `scene.{dark,light}.1440.t0–t4.png` are the scene seeked to 0.6, 3, 6.4, 10 and 15.5 s, one frame per beat. Instance: invite-only, no plans, so "Sign in" is the action.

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
