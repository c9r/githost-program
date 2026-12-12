# Brand landing on stones: trial frames and notes

## Landed (pr-type, 2026-12-12)

**githost main c50e6208** (e49b2d7b..c50e6208), under the landing lock. Lead and design-director signed it. Between round 4 and the push,
main moved five times (land-4, design-pages, collab queue-polish, overlap and People, plat-tenant, plat-d1). Each time I merged and
retook the baselines, and ran tsc/unit/web/ui. The final tip got tsc and unit; its last merge touched no web code. LANDING row: program main 83ac4035.

Follow-ups: the 404's warning triangle becomes a quiet stone (V5's round); ui-shots' table-row state crops are broken on main
(not brand); managed-lead swaps the front page to these tokens.

## Round 4 (pr-type, 2026-12-12): ready to land

githost brand-stones @ **ac102eef**, merged with main e31b4302 (land-4, design-pages, collab queue-polish and overlap, plat-tenant 4c).
Frames: `frames/final/` (1440 and 390, light and dark; the repo page is `repo.*`).

- **Merge:** main's new 404 (ErrorState) and sign-in (AuthSheet) are kept as design-pages built them, carrying the brand's copy
  (`COPY.notFound`, and the tagline as the sign-in subtitle). Blankslate's `narrow` sheet is gone: ErrorState is the page-level state.
  ui.test's 404 title expectation follows the brand's copy.
- **Checks:** tsc, unit, web and ui green on df2c2d64; ac102eef adds only retaken baselines and the README shots. The 12 baselines that
  moved with main's changes are retaken. axe 28/28 clean.
- **README shots:** retaken (githost df2c2d6). ui-shots failed before because the sign-in pages autofocus the name field and the
  blinking caret meant no two screencast frames agreed. tests/ui's normalize hides the caret; ui-shots now does too (d132481d).
- **Known, not brand:** ui-shots' table-row state crops (24) fail because `table.data tbody tr a[href*='/commit/']` isn't visible on
  main. Something on main changed the commits table. design-pages has been told.

## Round 3 (pr-type, 2026-12-12): the landing gate

githost `proposal/design-director/brand-stones` @ **97b6896f**, rebased on main 419f1adc. Frames: `frames/land/` (1440 and 390,
light and dark, merged #14), shot at 97b6896f.

- **Header:** lockup-small (F8, id-symbol), at a 20px mark and 18px on phones. It's lifted onto the nav's baseline, which I measured
  with Red Hat Text 500 in the browser: centered, the word sat 4.5px low at 20px and 3.5px low at 18px. The phone's mark-alone stays
  mark-small at 18px.
- **Empty repo:** fills its column (design-director). The 40rem sheet is for page-level states only.
- **Full gate on b851044d:** 14 of 15 green (build, cargo, tsc, api/1, api/2, web, battery, upgrade, signin, gh, billing, ui, serve,
  selfhost). `unit` failed on axe target-size: an issue label on /acceptance/atlas/issues had 23.4px of clear space. That was my
  `.who` link padding of 3px reaching it. At 2px (a 25px target), `unit` is green on 97b6896f. The remaining commit adds baselines
  and that one CSS value.
- **UI baselines:** all 36 retaken on b851044d (header, avatars, footer line). I looked at needs-you dark 1440 and pull light 390.
- **axe** (2a/2aa/21aa/22aa) on pulls 11, 12 and 14, the Overview, the repo, the 404 and the empty repo, light and dark, 1440 and 390:
  28 of 28 clean on 97b6896f.
- **README shots:** not retaken. `scripts/ui-shots.mjs --shoot` failed twice on its first full-page strip with "the screencast gave no
  usable frame", while tests/ui's own capture passed the same run. This looks like tooling or load, not the pages; design-pages has
  been told. The README's images still show the old header until someone retakes them.

## Round 2 (pr-type, 2026-12-11): design-director's fixes

githost `proposal/design-director/brand-stones` @ **405a1063**. The frames in `frames/stones2/` (1440, and 390 in `390/`, light/dark, now
with `merged` = #14) were shot at **bfecd9f5**. Three code-only commits came after them: 8d6f26bb (the axe fixes) and 405a1063 (the phone mark).
The 390 frames therefore still show the 24px phone mark and a scrolling push command.

- **Avatars:** F3's six tones, as the owner chose ("I like the chalky tones"; program project/brand 9e883a2). Light: dark stones with a paper
  initial. Dark: chalky stones with an ink initial. The hash-to-tone mapping is F3's. No permutation of six tones separates the seed's
  seven agents, because docs-writer and planner share an index, as do builder-7 and migration-planner. A spread tuned to the seed would
  overfit it. (Along the way: id-symbol's F7 moss/rose and my lifted dark values were tried and are off.)
  `contrast.test.mjs` now checks every tone: initial ≥4.5:1, and stone ≥3:1 on bg, surface, surface-2 and bg-page, in both themes. It
  passes, and a mutation makes it fail as it should.
- **Lockup:** the mark is 24px high on desktop. The old 22px box held only a ~12px mark, because the SVG carries the word's
  ascender and descender room; the boxes are now sized from the stones. It reads clearly led, a step above the nav. On phones, 24px cut
  the section name to "Repositor…", so the phone's mark alone is 18px (mark-small, the README's drawing for below 24px).
- **Settle:** removed, keyframes too.
- **404 and empty repo:** a centered sheet, 40rem wide.
- **Tagline:** "A git host where people and agents work together, in the open." in the footer and as the sign-in subtitle
  ("steer them" appeared only in Layout).
- **Merged plum (#14):** it holds. The Merged chip, the timeline node and the card edge are plum, distinct from the indigo link (#13)
  next to it in both themes.
- **axe** (wcag2a/aa, 21aa, 22aa; light and dark; 1440 and 390) on pull 11, 12 and 14, Overview, repo, 404 and the empty repo, at bfecd9f5.
  It was clean except for two findings, both fixed in 8d6f26bb and not yet re-run:
  - `target-size` on a linked name (`.who > a`, 21px tall) on #14 at 390 and on the repo's Recent activity at 1440. This is the shared Who
    component, not the brand. Fix: 3px block padding with a matching negative margin, so the target is 27px and the line doesn't grow.
  - `scrollable-region-focusable` on the empty repo's push command at 390. Fix: it wraps in a Blankslate instead of scrolling.


pr-type, 2026-12-11. githost `proposal/design-director/brand-stones` @ **998ae588**, rebased on main 1715866e (land-3).
Source of truth: program `project/brand` @ 0aa1b5a, `projects/brand/identity/symbol/final/`.

## Frames

`frames/main/` is main 1715866e (seed h8). `frames/stones/` is the branch (seed h9). Each has 1440 frames
(`pr`, `failing`, `overview`, `repo`, `notfound`, `empty` × light/dark) and the same set at 390 in `390/`,
without `failing`. `frames/icons.png` shows the favicon at 16 in a tab and at 32, and the app icon at 60 and 180 on paper and ink.
Seed times differ between the two (23 min ago vs 4 min ago); the data is the same.

## What's in

1. Header lockup (paper/ink SVGs inlined, swapped by `prefers-color-scheme`); the mark alone at 390 when a section title shows, with no vertical rule.
2. favicon.svg, favicon-16.png, and app-icon.svg as apple-touch-icon. These replace the blue branch glyph.
3. Colour roles per the README: paper `#f4f1ea` / ink `#151311` grounds, ink text, and warm muted text. Clay is gone from the UI: the current-tab underline, the focus ring and primary buttons are ink; the accent (links-as-accent, the notification dot, selected) is the stone indigo `#4a5180` / `#aeb3dc`.
4. Stone avatars (F3): an exact port of `avatars2.mjs` in `apps/web/src/lib/stones.ts`. Agents get slabs and people get round stones, in six tones. Orgs keep the tile.
5. Social card as og:image, and twitter:card.
6. Settle: the leaning stone drops in once on page load (600 ms), only under `prefers-reduced-motion: no-preference`.
7. README header as a `<picture>`.
8. 404 and empty repo use the v2 copy ("Nothing at this address", "No commits yet" with the push line for writers).

The contrast test passes (3/3) and tsc is clean. **axe was not run on these frames**. It runs with V5 when I next hold the slot.

## Blunt notes: what strains

- **There's no accent left but state.** With clay out of the tab underline, the button and the dot, the light page's only colour is green Open, amber Next and red. The stone indigo appears in a few small places (links, the notification dot) and doesn't register as brand colour. Main had one warm thread (the clay underline and dot) tying the header to the page. Stones is calmer and more serious, and also flatter. If brand-lead wants a thread, the owner's rule leaves only the leaning stone itself; I would not reintroduce clay.
- **The lockup reads small at 22px.** In the light header the word "githost" looks lighter and smaller than the nav labels beside it. I'd try 24px, or a heavier word weight in the SVG; that's brand-lead's and id-symbol's call, not mine.
- **Avatars, light: the tones cluster.** On the Overview, docs-writer, rhea-scout and planner all draw brown/umber stones; builder-7 and migration-planner both get steel. With seven agents, three look like the same stone. Six tones across a hue band this narrow (warm grey, umber, slate, steel, indigo, taupe) read as "a few greys" at 20px and below. At 16px in meta rows, slab vs round is barely visible, and the shapes don't carry identity yet; the initial does.
- **Avatars, dark: they're the brightest things on the page.** The dark tones are pale (`#aab6c1`…`#cdb19c`) with ink initials, so each avatar is a light chip on ink, brighter than the titles. On the PR timeline at 390 they pull the eye more than the content. I'd drop the dark tones about 15–20% in lightness and use paper initials, keeping 3:1 for the shape against `--bg-default`.
- **The dark ground holds.** `#151311` with warm text reads well and isn't muddy. The amber "Review required" attention panel on dark (390) is the warmest field on the page. It's attention, not clay, and it reads correctly, but next to the clay rule brand-lead should look at it.
- **State chips:** unchanged and fine: green Open, red failing, amber review. They're now the only saturated colour, which is arguably right.
- **Merged plum: not shot.** The seed has no merged pull in these frames. Plum vs the stone indigo accent is the obvious risk (two violets), and it needs one frame before landing.
- **404:** the copy is good. The warning triangle reads as an alarm for what is usually a permissions miss; I'd use a neutral glyph, or the leaning stone alone. I haven't changed it.
- **Empty repo:** good. The push line is the useful thing, and the commit glyph is quiet.
- **Favicon at 16** holds in a tab; at 32 and the app icon at 60/180 the clay ground with the ink word reads right on both paper and ink. app-icon.svg is only linked as apple-touch-icon (an SVG there is ignored by iOS; a 180 PNG is needed before it means anything).
- **Settle** only runs on load, so it fires on every navigation, not only "when something lands or arrives". To honor that brief it should be tied to an arrival event (a push or merge landing live). For now it is quiet enough to keep, or I can drop it.

## Recommendation

Land items 1–5, 7 and 8 as they are. Before landing, adjust the dark avatar tones and shoot a merged pull. Make the lockup size and the accent thread brand-lead's look. Settle: drop it from page load until there's an arrival to attach it to.
