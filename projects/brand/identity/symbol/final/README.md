# githost: the stones, final

*id-symbol, 2026-12-11. Final pass on the identity the owner chose ("beautiful, simple, symbiotic").*

Two stones, unlike in character, set side by side with a small gap. The dark one stands, and the clay one leans toward it. Two of a kind, each its own shape, together with room between them. Nothing here is a logo of git, a server or a robot. We don't assign the mark a meaning; it gathers one from use. The record lives in the product.

## The boards, in order

| Board | What it settles |
|---|---|
| `boards/F1-mark.webp` | The Lean, redrawn back to the first Lean's grace. The ink stone is a tall pebble with a flattened face. The clay stone is rounder and tilts −32°. The gap is the brand's measure. Includes size ladder, mono, and recognition rows (the Mastercard concern is closed: two unlike stones never read as two circles). |
| `boards/F2-wordmark.webp`, `F2a-wordmark-survey.webp` | The wordmark: Host Grotesk 600, drawn. Terminals softened into slight convex curves (`soften.mjs`, k = 0.055). The i's tittle is a small stone. |
| `boards/F2b-lockup-baseline.webp` | The lockup. The stones sit on the baseline with the o's overshoot, the crown at the ascender, and a mark-to-word gap of ¾ the ink stone's width. |
| `boards/F3-color-icons-avatars.webp` | Color roles in light and dark, app icons on light and dark wallpaper, the 16px pixel favicon, and the avatar system. |
| `boards/F4-world.webp`, `F4a-hero-paper.webp`, `F4b-hero-ink.webp` | The world: githost.ai's hero on paper and on ink, desktop and mobile, social card, stickers, the stone field, type, and motion. |

## Rules

- **The Lean is the mark.** The Pair (`mark-pair.svg`) is a pose for motion and illustration, not a second logo.
- **Clay is a ground only at icon scale.** The app icon and the favicon are clay tiles with an ink stone and a sand stone. Nothing larger sits on clay: no clay hero, card, sticker, panel or band. Everywhere else the ground is paper or ink, and clay appears only as the leaning stone and the i's dot.
- **Dot rule.** The tittle is clay on paper and on ink. In mono it takes the word's color.
- **Lockup geometry.** The stones stand on the baseline, with the o's overshoot below it. The crown reaches the ascender. The gap from mark to word is ¾ of the ink stone's width.
- **Small sizes are drawn, not scaled.** Below 24px use `mark-small*.svg` (gap 5.5 rather than 2.6, so the stones never fuse). At 16px use the hand-placed pixel drawing `favicon-16.*`.
- **No light type or light elements on large clay.** This rule follows from the clay rule, but it is stated because it was the failure mode.

## Color roles

| Role | Day | Night | Use |
|---|---|---|---|
| `brand.ground` | paper `#f4f1ea` | ink `#151311` | githost.ai, docs, social card, stickers, everything above icon scale |
| `brand.tile` | clay `#c2492f` | clay `#c2492f` | app icon and favicon only |
| `mark.a` (standing stone) | `#1d1a17` | `#ece8e1` | |
| `mark.b` (leaning stone) | `#c2492f` | `#d0573c` | |
| `mark.on-tile` | ink `#1d1a17` + sand `#f1ece2` | same | stones on the clay tile |
| `wordmark` | `#1d1a17` | `#ece8e1` | the tittle follows `mark.b` |
| `text.secondary` | `#4a443d` | `#c9c2b8` | subheads |

The night clay is lifted to `#d0573c` so that it keeps its weight against ink. The app icon is lifted off the wallpaper by a soft vertical gradient on the tile and a 13% hairline edge, so it holds on both light and dark wallpaper (F3).

## Type

- **Host Grotesk 600** for display and for the wordmark, which is drawn from it rather than set.
- **Red Hat Text** for UI and body.

Both are open (OFL) and loaded from `@fontsource`.

## Avatars (F3, tones revised in F7; `src/avatars2.mjs`)

- **People are round stones; agents are slabs.** The shape tells you which one you're looking at before any label does. Each identity's stone and tone are hashed from its name, so they are stable everywhere.
- **Six tones**, in the order the product hashes to (tone 1–6). Each is listed as light / dark:
  1. moss `#545f37` / `#5c6b40`
  2. indigo `#4a5180` / `#606291`
  3. umber `#6e5443` / `#815e44`
  4. graphite `#3b3835` / `#66625e`
  5. steel `#3f6582` / `#3b6b83`
  6. dusk rose `#794e61` / `#85596c`
- **Why these six** (`boards/F7-avatar-tones.webp`). The original slate and taupe were nearly grey (OKLCH chroma ≈ 0.02). Slate shared steel's hue and taupe shared umber's warmth, so on the Overview seven agents read as three families. Moss and dusk rose replace them at the hued tones' lightness and chroma (L ≈ 0.47, C ≈ 0.06). The six now span olive, blue, indigo, rose, brown and neutral.
- **Clear of state and brand color.** Moss leans olive (hue 121°) at half state green's chroma. Rose sits between merged plum (330°) and red (28°) at half their chroma. None is clay.
- **Dark mode.** The stones are dark, with paper initials rather than pale chips with ink, so avatars never outshine the titles. All six sit in the narrow band where the paper initial passes AA (≥ 4.7:1 on `#ece8e1`) and the stone holds 3:1 on the ink page `#151311`. Hue carries the difference there.
- **Initial:** Red Hat Text 600, paper `#f6f3ec` on every tone in both modes. Light: 5.6:1 to 10.5:1. Dark: 5.2:1 to 5.5:1.
- **Limit:** seven names on six tones always repeat one, and the hash decides which. On the seed, docs-writer and planner share umber, and builder-7 and migration-planner share steel. The shape and the initial carry them.

## The world (F4)

- **Hero:** "Room to try. A record to trust." Set in Host Grotesk 600, with the subhead verbatim. The big Lean sits beside it and a stone field runs under it.
- **Stone field** (`ground()` in `src/pattern.mjs`): stones resting on a hairline ground line, every one whole, never cropped by an edge. Upright, round and lying stones of different sizes stand at the brand gap, in stone tones, with at most one clay stone in a row. On the hero and the social card the big Lean stands on the same ground at the right.
- **Buttons** are square, radius 0, as in the product (agreed with design-director). Primary is ink on paper by day and paper on ink by night. Round is kept for people.
- **Motion:**
  - *Settle* (600 ms, ease-out, no bounce): the clay stone arrives upright and slightly high, leans in, overshoots by 3°, and comes to rest against the ink stone. Used for app launch, a merge landing, and the front page on load.
  - *Breath* (2.4 s loop): the clay stone eases a few degrees off the ink stone and back, for waiting.

  Users who prefer reduced motion get the still mark. Nothing else moves.
- **Social card:** 1200×630, on paper (`svg/social-card.png`).

## Assets (`svg/`)

| Group | Files |
|---|---|
| Mark | `mark.svg`, `mark-on-ink.svg`, `mark-on-clay.svg` (ink and sand stones, icon contexts only), `mark-mono.svg`, `mark-small.svg`, `mark-small-on-ink.svg`, `mark-pair.svg` |
| Wordmark | `wordmark-paper.svg`, `wordmark-ink.svg` |
| Lockups | `lockup-paper.svg`, `lockup-ink.svg`, `lockup-mono.svg` |
| Icons | `app-icon.svg` (clay tile), `app-icon-ink.svg`, `favicon.svg` (vector), `favicon-16.svg` + `favicon-16.png` (pixel-drawn) |
| Social | `social-card.png` |
| Fallback name | `lockup-longroom-paper.svg`, for longroom. The stones carry over unchanged, and only the word is redrawn. |

`lockup-clay.svg` and `wordmark-clay.svg` were retired at d3e5eef.

## Source

All assets are generated from `src/`:

- `node src/export.mjs` writes `svg/`.
- `mark.mjs` holds the final parameters (`VF`).
- `stone.mjs` draws a stone: four extremum nodes and one cubic per quadrant.
- `pixel.mjs` holds the 16px grid.
- `word.mjs`, `soften.mjs` and `lock2.mjs` build the wordmark and lockups.
- `hero.mjs`, `social.mjs` and `f4.mjs` draw the world.
- `cov.mjs` measures pixel coverage for the 16px drawing. PNGs are encoded directly with zlib, because ImageMagick's SVG delegate doesn't run in the sandbox.

The other files are board scripts and exploratory work kept for the record: `icons2.mjs`, `survey.mjs`, `m1.mjs` and `w1.mjs`.
