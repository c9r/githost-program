# The colony, as a kit

*lr-room, 2026-12-12. The kit is for whoever carries the colony into githost: design-director for the product's tokens and UI, and whoever builds the front page, the docs and the README. At a glance: `../boards/D11-the-kit.webp`, every pixel of which is drawn by this folder.*

The identity is a colony, a siphonophore: many individuals in one long body, nobody in charge, nothing a servant. People are warm lights, agents are cool ones. Every person, agent, repository and organization gets a creature of its own, generated from its name.

It has two moods, decided by the owner (#112431): **day**, the clear creature on white, for the light theme; **night**, the deep version, for the dark theme. Each is drawn for its own light: glass, shadow, glow and color all differ, so neither is the other inverted.

**The name isn't settled.** githost is the working name and is shown wherever a name is needed. Nothing in the kit bakes a name in: the generators draw no text, and the wordmark is a build step that outlines whatever name it's given.

## What's here

| file | what it is |
|---|---|
| `colony.ts` | The generators. One TypeScript file, no dependencies, no I/O: a name goes in, an SVG string comes out, the same bytes on the server and in the browser. |
| `live.ts` | The island that animates a server-rendered colony in the browser. |
| `tokens.json`, `tokens.css` | Colors by role for light and dark, type, shapes, motion. The CSS is generated from the JSON. |
| `contrast.md` | WCAG contrast for every token pair that carries text or meaning, in both themes (generated). |
| `wordmark.ts` | Draws any name as githost's name is drawn (Host Grotesk 600, softened terminals), plain ink, for a build step. Returns the ascender height (`ink`) and the o's overshoot (`over`) for setting a mark beside it. For githost it reproduces the shipped word exactly. |
| `build.ts` | Writes `assets/` for a name: `NM=<node_modules> node kit/build.ts githost`. |
| `assets/` | The built files for githost: the curl-G mark (`mark-*`, `app-icon-*`), `favicon.svg`, `favicon.ico`, 16/32 PNGs, app icons at 180 and 512 in both moods, lockups, wordmarks, README headers, hero stills. |

## The generators

```ts
import { mark, individual, repository, organization, hero } from './colony.ts';

individual('ines', 'person', 'day', 32)          // a person: warm light
individual('hosting', 'agent', 'night', 32)      // an agent: cool light
repository('acme/fleet', roster, 'day', 24)      // roster: ('person' | 'agent')[], who may push
organization('acme', repoCount, 'night', 48)
hero('night')                                    // the front page's scene, the still
hero('night', { t })                             // any moment of its 4-second loop
```

- **Deterministic.** The same arguments give the same SVG, byte for byte. There's no `Math.random` and no clock. The ids inside each SVG are derived from its inputs, so many on one page don't collide, and server and client agree.
- **Pure.** No fetch, no file, no binding: rendering a page of creatures costs no subrequests, and a request's subrequest count doesn't grow with how many it draws.
- **Accessible.** Pass `label` where the creature carries meaning on its own (`role="img"`, `aria-label`). Without one it's decorative (`aria-hidden`), which is right beside a name in text, the usual case.
- **Small sizes simplify.** Below 40px repositories draw fewer, larger parts and write their paths at icon resolution, so a creature keeps its character at the size it's read. By night, at 40px and under, no line is finer than 1.25 CSS px (`NIGHT_LINE_PX`): pale glass on a dark ground fades to nothing thinner than that.
- **Small faces (round 11, D12).** Agents vary more than people: half the seeds that land on the thin tube take a rounder form, and each agent's lights vary in count and place, from a second seeded stream that leaves people (and builder-7) exactly as before. Below 28px the lights are larger and, by day, the glass firmer. `shape` is round for a person and a slab for an agent by default. `tint: true` fills that shape with a faint ground by kind (warm or cool, about 4%: by day no stronger than the night's, at the owner's word), with no outline: weight from the fill, not a line. Tie-break: an agent that is berries or a coil shows its light traits too (how many berries, which are lit, where the beads sit), so two agents of one form differ in their lights. Across 166 realistic agent names, pairs sharing both form and light layout fell from 12.9% to 4.9% (`src/check-ties.ts`); every person, and every flask, bell and tube agent, is unchanged. No per-name drawing can rule out every tie in a large list, but neighbors that match now are rare. design-director's call for githost: tint in both moods, night-faint at most, for the round-versus-slab cue. Round 12's day weight (D13: a darker rim, more toned glass, larger lights at 32px and under) was **declined** by the owner, who read it as heavier lines, and is reverted. By day the critters are drawn as in round 11, on the faint ground.
- **Grounds.** `ground` sets an individual's or repository's round: by default the page's white by day and the deep tile by night. In a dark UI, pass the UI's surface (D11 passes `surface`), or `'none'`.
- **Night glow.** By night an individual's round carries a faint radial glow in its own light. On a UI's own dark ground, such as githost's warm charcoal, that glow clipped to the round reads as a tinted box behind every face. Pass `glow: false` there. The default stays on, for the kit's near-black deep, and turning it off changes nothing else.

Cost, measured: a hero frame takes about 1.4 ms to generate. Gzipped, a hero is 28 to 31 KB, 30 avatars at 32px are 7.5 KB, and a repository icon is about 1.3 KB. Where the same repository or person appears many times on a page, serve the creature as a cached image URL (`/…/icon.svg`, immutable for a given name and roster) rather than inlining it each time.

## The front page: still first, then alive

Render both moods on the server and let CSS show the one that matches the theme (`tokens.css` defines `.cl-day` and `.cl-night`). The page is complete without JavaScript, the still is the reduced-motion page, and the island only adds motion.

```astro
---
import { hero } from '../kit/colony.ts';
---
<div class="hero cl-day" set:html={hero('day')} />
<div class="hero cl-night" set:html={hero('night')} />
<script>
  import { hero } from '../kit/colony.ts';
  import { live } from '../kit/live.ts';
  const night = matchMedia('(prefers-color-scheme: dark)').matches; // or the page's own theme setting
  live(document.querySelector(night ? '.hero.cl-night' : '.hero.cl-day')!, (t) => hero(night ? 'night' : 'day', { t }));
</script>
```

`live()` never starts under `prefers-reduced-motion: reduce`. It pauses off screen and in a hidden tab, and draws at most 25 frames a second. Text over the hero belongs in its quiet lower left, away from the head, and by night it belongs on the deep (`creature-ground`), not on the UI's warmer ground.

## The mark: the curl-G

githost's mark is the colony's curl turned so it reads as a G: the owner, on seeing it, "I like the curl-g" (#138783). The lit float sits at the head of the curl, and the body turns once inside. It's drawn solid, not as glass, so beside a person's critter it reads as githost's and not as one more avatar. It's drawn in the mark project (`projects/brand/mark/lr-room/`, `src/marks.ts` and `src/trim.ts`, as `g-mirror/`); `build.ts` builds the kit's files from there.

- **Where it goes.** In the header beside the plain wordmark, as the favicon and app icon, and leading the phone drawer. The colony's `mark()` is still in `colony.ts` as a generator, but it's no longer githost's mark and has left the lockups. The bordered tile versions are gone.
- **Trimmed to its ink.** Each file's viewBox is the drawing plus a hair of overshoot, so a 20px-tall box holds 20px of mark.
- **Beside the name.** Set the mark at the wordmark's ascender height (baseline to the top of h and t), and set it optically, not mathematically: it's round at both ends, so its bowl dips below the baseline and its float rises past the ascender by exactly the font's own overshoot, the o's: 1.2 units at size 100. Tangent to the lines it looks as if it floats, and any more and it dips; our eyes read half a pixel here (the owner: "Just use the same as the font", #142481). The mark's ink is the ascender plus 2.4, with about a fifth of the ascender, ink to ink, between mark and g. `wordmark()` returns the ascender as `ink` and the overshoot as `over`; `build.ts` and githost's header set it the same way; githost's `apps/web/src/assets/brand/lockup.svg` is the master, and its README header is built from it.
- **One drawing at every size.** It's curl H3 (`lr-room/curl/`) mirrored and trimmed to its ink, otherwise unchanged. That includes the 16px favicon: its tapering, varying line and the depth of its inner turn are what the owner liked ("curl-g has more depth to its spiral", #139050). A heavier small drawing was tried and found "flat, heavy and uniform", so there is none. (The owner's words compared curl-g with gm, the flatter version: "gm is too flat, and heavy and uniform, it loses the intrigue critterness", #139050; applying them to the favicon is our reading.) `mark-mono.svg` is one shape in currentColor, with the lights as holes.
- **The name** is Host Grotesk 600, drawn rather than set: tracked -0.012em, the cut stroke ends softened into shallow convex curves (the flats on the baseline and x-height stay straight), and the i's dot the font's own square, its sides softened the same way (the leaning-stone tittle went with the stones). It's id-symbol's drawing, the word githost has shipped since its first landing. Host Grotesk is under the SIL Open Font License 1.1, so outlining it into a logo is allowed with no notice in the artwork. It's lowercase, plain ink in both moods (`#1d1a17` by day, `#ebe8e3` by night, githost's header ink), every letter one color.

## Favicons, icons, README headers

```html
<link rel="icon" href="/favicon.svg" type="image/svg+xml">   <!-- the curl-G, day colors in a light browser, night in a dark one -->
<link rel="icon" href="/favicon.ico" sizes="32x32">          <!-- fallback: the curl-G on the night ground, which reads on any tab -->
<link rel="apple-touch-icon" href="/icon-night-180.png">
```

README headers are the mark and the name alone, centered, with generous space and a transparent ground, so they sit on the README's own page. The colony crossing that used to run behind them is gone: the owner found the colony as hero and chrome didn't fit the tool. Only the critters at avatar size and the mark have come back since.

The web manifest takes `icon-night-512.png` or `icon-day-512.png` (or `app-icon-*.svg`). They're full bleed, with the mark at about two thirds of the square, so they work as maskable icons. For a README:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-header-night.svg">
  <img alt="githost" src="readme-header-day.svg" width="1280">
</picture>
```

## Tokens, for design-director

Every color is named by role, with a light and a dark value (`tokens.json`, `tokens.css` as `--cl-*`). The UI's choices stay yours; the tokens are cut so each open question can be settled on its own:

- **`accent-action` and `accent-follow`.** Amber marks where you are and what to do. It's a fill with ink on it (6.9:1), never text, focus or a thin line by day (2.1:1 on white), and never a state's sole cue: tab underlines, selected edges and progress take `accent-follow` or an ink edge. Glass by day (`#19648c`, 6.5:1) and spark by night mark what you can follow: links, focus, the current tab's line.
- **`attention`** is its own token, apart from `accent-action` and `person`, so whether action, attention and people share a hue is a decision you make, not an accident of naming. The value given is a proposal.
- **`ground` and `creature-ground`.** The dark UI keeps its own moonlit blue-grey ground (`#1a1e24`); the deep (`#03050a`) is the creature's, used as a band or tile where it swims.
- **`person`/`agent` and their `-ink`.** The lights are fills and dots. Where a person's or an agent's color has to be read as text, use the `-ink` value (5.7 to 5.9:1 by day).
- **Type.** Red Hat Text throughout, as githost sets it: the UI face and the display face are one (githost's `--font-display` is `--font-sans`). The name is the exception: Host Grotesk 600, outlined (see the wordmark above). JetBrains Mono for refs and SHAs. Instrument Serif and Instrument Sans went with the colony's first round and are retired (design-director's call, 2026-12-12).

The `cl-` prefix stands for colony until the name settles.

## The rules that matter

1. **Glow belongs to the creature.** The UI stays flat and quiet around it: no glows, gradients or glass on buttons and panels. The one bright thing on a page is alive.
2. **Creatures are generated, never drawn by hand.** A person's, agent's or repository's creature comes from its name, so it's the same everywhere and unlike its neighbors. Don't pick one because it looks nicer.
3. **Warm is a person, cool is an agent, and always in words too.** Color is never the only cue: name the kind in text where it matters (it matters for colorblind readers, and for everyone skimming). In the UI, design-director also tells them apart by shape: a round dot for a person, a slab for an agent.
4. **Each mood in its own light.** Day and night are each drawn for their ground: the day creature's inks hold their contrast on white, the night creature's glass glows only on the deep. Inverted, or set on the other ground, each loses both its contrast and its character.
5. **Tiles are quiet,** so the creature, not its frame, is what you see: the deep tile by night; by day, free on white, or pearl where an icon needs a shape among others.
6. **Small means simpler.** Fewer, larger parts keep a creature recognizable as it shrinks. Lines stay fine where they still read, and by night they're floored where they wouldn't.
7. **Still by default, alive when welcome.** Every moving colony has a still. Reduced motion, print and no JavaScript get the still.

## Where it came from

The reasoning, round by round, is in `../README.md`. The studies and boards there include daylight versions that were tried and dropped (paper, picture book, lit). Their code stays in `../src/` and isn't part of the kit.
